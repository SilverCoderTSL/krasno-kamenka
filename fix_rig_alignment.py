#!/usr/bin/env python3
import pathlib
import shutil
import sys

DEFAULT_TARGET = pathlib.Path("js/vehicles/builder_vehicle_assembly.js")
target = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_TARGET

if not target.exists():
    # Fallback to current directory if run directly inside js/vehicles/
    local_candidate = pathlib.Path("builder_vehicle_assembly.js")
    if local_candidate.exists():
        target = local_candidate
    else:
        print(f"Error: Could not find {target}", file=sys.stderr)
        sys.exit(1)

backup = target.with_suffix(target.suffix + ".bak")
shutil.copy2(target, backup)
src = target.read_text(encoding="utf-8")

# 1. Front license plate positions for the 6 remodeled cars
front_anchor = '      dacia_sandero:  [0, 0.420, 2.081],'
front_addition = """      dacia_sandero:  [0, 0.420, 2.081],
      stallion_gt:    [0, 0.390, 2.382],
      valford_tauron: [0, 0.415, 2.555],
      valford_v150:   [0, 0.575, 3.005],
      bowline_malibay:[0, 0.425, 2.415],
      bowline_silvano1500:[0, 0.555, 3.005],
      corsair_ss:     [0, 0.420, 2.385],"""

if front_anchor not in src:
    print("Error: Could not find FRONT_PLATE_POS anchor in builder_vehicle_assembly.js", file=sys.stderr)
    sys.exit(1)
if "stallion_gt:    [0, 0.390, 2.382]," not in src:
    src = src.replace(front_anchor, front_addition, 1)

# 2. Rear license plate positions matching each car's pAlc / rear bumper
rear_anchor = '      dacia_sandero:  [0,     0.445, -2.069],'
rear_addition = """      dacia_sandero:  [0,     0.445, -2.069],
      stallion_gt:    [0,     0.550, -2.362],
      valford_tauron: [0,     0.420, -2.568],
      valford_v150:   [0,     0.490, -3.025],
      bowline_malibay:[0,     0.515, -2.425],
      bowline_silvano1500:[0, 0.480, -3.015],
      corsair_ss:     [0,     0.565, -2.402],"""

if rear_anchor not in src:
    print("Error: Could not find REAR_PLATE_POS anchor in builder_vehicle_assembly.js", file=sys.stderr)
    sys.exit(1)
if "stallion_gt:    [0,     0.550, -2.362]," not in src:
    src = src.replace(rear_anchor, rear_addition, 1)

# 3. Exhaust tip fallback per vehicle when _buildDynamicExhaust returns empty
exh_anchor = '    const tipList = (exhaustTips && exhaustTips.length > 0) ? exhaustTips : [{ x: -0.42, y: 0.36, z: -halfLen - 0.14, dir: "rear" }];'
exh_replacement = """    const CAR_EXHAUST_FALLBACK = {
      stallion_gt: [
        { x: -0.58, y: 0.28, z: -2.43, dir: "rear" },
        { x:  0.58, y: 0.28, z: -2.43, dir: "rear" }
      ],
      valford_tauron: [
        { x: -0.50, y: 0.285, z: -2.62, dir: "rear" },
        { x:  0.50, y: 0.285, z: -2.62, dir: "rear" }
      ],
      valford_v150: [
        { x: -0.98, y: 0.36, z: -2.52, dir: "left" }
      ],
      bowline_malibay: [
        { x: -0.54, y: 0.272, z: -2.46, dir: "rear" },
        { x:  0.54, y: 0.272, z: -2.46, dir: "rear" }
      ],
      bowline_silvano1500: [
        { x: -0.98, y: 0.36, z: -2.52, dir: "left" }
      ],
      corsair_ss: [
        { x: -0.58, y: 0.305, z: -2.44, dir: "rear" },
        { x:  0.58, y: 0.305, z: -2.44, dir: "rear" }
      ]
    };
    const tipList = (exhaustTips && exhaustTips.length > 0)
      ? exhaustTips
      : (CAR_EXHAUST_FALLBACK[vehicleId] || [{ x: -0.42, y: 0.36, z: -halfLen - 0.14, dir: "rear" }]);"""

if exh_anchor not in src:
    print("Error: Could not find tipList anchor in builder_vehicle_assembly.js", file=sys.stderr)
    sys.exit(1)
if "CAR_EXHAUST_FALLBACK" not in src:
    src = src.replace(exh_anchor, exh_replacement, 1)

# 4. Wheel arch alignment hook in updateVisuals loop
wheel_anchor = "          const suspY = (state.wheelOffsets && state.wheelOffsets[i] !== undefined) ? state.wheelOffsets[i] : -spec.restLength * 0.45;"
wheel_replacement = """          const CAR_WHEEL_ALIGN = {
            stallion_gt:         { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            valford_tauron:      { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            valford_v150:        { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            bowline_malibay:     { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            bowline_silvano1500: { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            corsair_ss:          { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 }
          };
          const wAlign = CAR_WHEEL_ALIGN[vehicleId] || { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 };
          const rawSuspY = (state.wheelOffsets && state.wheelOffsets[i] !== undefined) ? state.wheelOffsets[i] : -spec.restLength * 0.45;
          const suspY = rawSuspY * wAlign.suspScale + wAlign.dy;"""

if wheel_anchor not in src:
    print("Error: Could not find suspY anchor in builder_vehicle_assembly.js", file=sys.stderr)
    sys.exit(1)
if "CAR_WHEEL_ALIGN" not in src:
    src = src.replace(wheel_anchor, wheel_replacement, 1)

mount_anchor = "          wa.mount.position.set(effWx, wa.def.y + suspY, wa.def.z);"
mount_replacement = "          wa.mount.position.set(effWx + sideSign * wAlign.dx, wa.def.y + suspY, wa.def.z + wAlign.dz);"
if mount_anchor in src and "sideSign * wAlign.dx" not in src:
    src = src.replace(mount_anchor, mount_replacement, 1)

target.write_text(src, encoding="utf-8")
print(f"Updated {target} (backup saved at {backup})")
