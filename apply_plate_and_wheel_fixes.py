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

# 1. Remove front license plates on stallion_gt (Mustang) and corsair_ss (Camaro)
no_front_old = (
    'const NO_FRONT_PLATE = new Set(["gtr_r35", "nsx_typer", "gr_gt", "adder_vx", '
    '"porsche_dakar", "wrx", "evo", "toroferro_v10", "toroferro_v12"]);'
)
no_front_new = (
    'const NO_FRONT_PLATE = new Set(["gtr_r35", "nsx_typer", "gr_gt", "adder_vx", '
    '"porsche_dakar", "wrx", "evo", "toroferro_v10", "toroferro_v12", '
    '"stallion_gt", "corsair_ss"]);'
)
if no_front_old in src:
    src = src.replace(no_front_old, no_front_new, 1)

# 2. Front license plate positions for cars that keep a front plate
front_anchor = '      dacia_sandero:  [0, 0.420, 2.081],'
front_addition = """      dacia_sandero:  [0, 0.420, 2.081],
      valford_tauron: [0, 0.415, 2.555],
      valford_v150:   [0, 0.575, 3.005],
      bowline_malibay:[0, 0.425, 2.415],
      bowline_silvano1500:[0, 0.555, 3.005],"""
if front_anchor in src and "valford_tauron: [0, 0.415, 2.555]," not in src:
    src = src.replace(front_anchor, front_addition, 1)

# 3. Rear license plate positions matching each car's rear plate recess
rear_anchor = '      dacia_sandero:  [0,     0.445, -2.069],'
rear_addition = """      dacia_sandero:  [0,     0.445, -2.069],
      stallion_gt:    [0,     0.550, -2.362],
      valford_tauron: [0,     0.420, -2.568],
      valford_v150:   [0,     0.490, -3.025],
      bowline_malibay:[0,     0.515, -2.425],
      bowline_silvano1500:[0, 0.480, -3.015],
      corsair_ss:     [0,     0.565, -2.402],"""
if rear_anchor in src and "stallion_gt:    [0,     0.550, -2.362]," not in src:
    src = src.replace(rear_anchor, rear_addition, 1)

# 4. Snap wheel z to each car's front/rear arch centers + apply CAR_WHEEL_ALIGN (dx, dy, dz, suspScale)
wheel_anchor = "          const suspY = (state.wheelOffsets && state.wheelOffsets[i] !== undefined) ? state.wheelOffsets[i] : -spec.restLength * 0.45;"
wheel_replacement = """          const CAR_ARCH_Z = {
            stallion_gt:         { front:  1.425, rear: -1.295 },
            valford_v150:        { front:  1.940, rear: -1.743 },
            valford_tauron:      { front:  1.514, rear: -1.354 },
            corsair_ss:          { front:  1.486, rear: -1.366 },
            bowline_silvano1500: { front:  1.920, rear: -1.725 },
            bowline_malibay:     { front:  1.429, rear: -1.309 }
          };
          const CAR_WHEEL_ALIGN = {
            stallion_gt:         { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            valford_v150:        { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            valford_tauron:      { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            corsair_ss:          { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            bowline_silvano1500: { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            bowline_malibay:     { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 }
          };
          const archCfg = CAR_ARCH_Z[vehicleId];
          const wAlign = CAR_WHEEL_ALIGN[vehicleId] || { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 };
          const targetZ = archCfg ? ((wa.def.z >= 0 || wa.def.steer) ? archCfg.front : archCfg.rear) : wa.def.z;
          const rawSuspY = (state.wheelOffsets && state.wheelOffsets[i] !== undefined) ? state.wheelOffsets[i] : -spec.restLength * 0.45;
          const suspY = rawSuspY * wAlign.suspScale + wAlign.dy;"""

if wheel_anchor in src and "CAR_ARCH_Z" not in src:
    src = src.replace(wheel_anchor, wheel_replacement, 1)

mount_anchor = "          wa.mount.position.set(effWx, wa.def.y + suspY, wa.def.z);"
mount_replacement = "          wa.mount.position.set(effWx + sideSign * wAlign.dx, wa.def.y + suspY, targetZ + wAlign.dz);"
if mount_anchor in src and "targetZ + wAlign.dz" not in src:
    src = src.replace(mount_anchor, mount_replacement, 1)

target.write_text(src, encoding="utf-8")
print(f"Updated {target} (backup saved at {backup})")
