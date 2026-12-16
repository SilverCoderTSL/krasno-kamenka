#!/usr/bin/env python3
import pathlib
import re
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

# 1. Exclude stallion_gt and corsair_ss from front license plates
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

# 2. Front license plate positions just proud of front bumper/fascia (+Z)
front_block_pattern = re.compile(
    r"(const FRONT_PLATE_POS = \{)(.*?)(\n    \};)",
    re.DOTALL,
)
front_entries = """
      fortuner:       [0, 0.515, 2.368],
      hilux:          [0, 0.465, 2.660],
      patrol_y61:     [0, 0.515, 2.522],
      lc100:          [0, 0.460, 2.588],
      rangerover:     [0, 0.505, 2.518],
      jeep_wrangler:  [0, 0.495, 2.418],
      mega_cruiser:   [0, 0.545, 2.685],
      uaz452:         [0, 0.545, 2.280],
      toyota_coaster: [0, 0.545, 3.529],
      jimny:          [0, 0.425, 1.776],
      dacia_sandero:  [0, 0.420, 2.081],
      delica:         [0, 0.525, 2.303],
      valford_tauron: [0, 0.415, 2.605],
      valford_v150:   [0, 0.575, 3.025],
      bowline_malibay:[0, 0.425, 2.455],
      bowline_silvano1500:[0, 0.555, 3.025],"""
if front_block_pattern.search(src):
    src = front_block_pattern.sub(rf"\1{front_entries}\3", src, count=1)

# 3. Rear license plate positions just proud of rear bumper/recess (-Z)
rear_block_pattern = re.compile(
    r"(const REAR_PLATE_POS = \{)(.*?)(\n    \};)",
    re.DOTALL,
)
rear_entries = """
      nsx_typer:      [0,     0.355, -2.265],
      gr_gt:          [0,     0.445, -2.420],
      adder_vx:       [0,     0.620, -2.238],
      porsche_dakar:  [0,     0.505, -2.328],
      wrx:            [0,     0.455, -2.249],
      evo:            [0,     0.465, -2.285],
      fortuner:       [0,     0.790, -2.350],
      hilux:          [0,     0.465, -2.653],
      patrol_y61:     [0.375, 0.805, -2.393],
      lc100:          [0,     0.845, -2.494],
      rangerover:     [0,     0.855, -2.480],
      jeep_wrangler:  [0.560, 0.475, -2.263],
      mega_cruiser:   [0.240, 0.855, -2.489],
      uaz452:         [0.420, 0.785, -2.204],
      toyota_coaster: [0,     0.840, -3.506],
      jimny:          [0,     0.455, -1.686],
      toroferro_v10:  [0,     0.340, -2.298],
      toroferro_v12:  [0,     0.335, -2.508],
      dacia_sandero:  [0,     0.445, -2.069],
      delica:         [0,     0.730, -2.222],
      gtr_r35:        [0,     0.585, -2.377],
      humvee:         [0,     0.580, -2.504],
      stallion_gt:    [0,     0.550, -2.405],
      valford_tauron: [0,     0.420, -2.615],
      valford_v150:   [0,     0.490, -3.040],
      bowline_malibay:[0,     0.515, -2.455],
      bowline_silvano1500:[0, 0.480, -3.030],
      corsair_ss:     [0,     0.565, -2.445],"""
if rear_block_pattern.search(src):
    src = rear_block_pattern.sub(rf"\1{rear_entries}\3", src, count=1)

# 4. Keep wheel Z on wa.def.z + wAlign.dz with dz = 0.0 by default so wheels stay aligned with spec.wheels
wheel_align_pattern = re.compile(
    r"          const CAR_WHEEL_ALIGN = \{.*?\n          const suspY = rawSuspY \* wAlign\.suspScale \+ wAlign\.dy;",
    re.DOTALL,
)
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
if wheel_align_pattern.search(src):
    src = wheel_align_pattern.sub(clean_wheel_block, src, count=1)

src = re.sub(
    r"wa\.mount\.position\.set\(effWx \+ sideSign \* wAlign\.dx,\s*wa\.def\.y \+ suspY,\s*[^)]+\);",
    "wa.mount.position.set(effWx + sideSign * wAlign.dx, wa.def.y + suspY, wa.def.z + wAlign.dz);",
    src,
    count=1,
)

target.write_text(src, encoding="utf-8")
print(f"Updated {target} (backup saved at {backup})")
