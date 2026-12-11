// ============================================================================
// KRASNO-KAMENKA — 3D RACETRACK GEOMETRY, ELEVATION PROFILES, KERBS & CHECKPOINTS
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildGpCircuitSegments() {
    this.gpCircuits = [];
    if (!KK.SMOOTH_TARMAC_ZONES) return;
    for (const tz of KK.SMOOTH_TARMAC_ZONES) {
      if (!tz.isGpCircuit || !tz.waypoints || tz.waypoints.length < 4) continue;
      const wp = tz.waypoints, n = wp.length, raw = [], subPerSeg = 24;
      for (let i = 0; i < n; i++) {
        const p0 = wp[(i - 1 + n) % n], p1 = wp[i], p2 = wp[(i + 1) % n], p3 = wp[(i + 2) % n];
        const y0 = p0[2] || 0, y1 = p1[2] || 0, y2 = p2[2] || 0, y3 = p3[2] || 0;
        for (let s = 0; s < subPerSeg; s++) {
          const t = s / subPerSeg, t2 = t * t, t3 = t2 * t;
          const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
          const z = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
          const dy = 0.5 * ((2 * y1) + (-y0 + y2) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (-y0 + 3 * y1 - 3 * y2 + y3) * t3);
          raw.push([x, z, dy]);
        }
      }
      // Arc-length resample to uniform ~12m chords so 3D road matches terrain curvature within <2cm everywhere
      const cum = new Float64Array(raw.length + 1);
      for (let i = 0; i < raw.length; i++) {
        const a = raw[i], b = raw[(i + 1) % raw.length];
        cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      }
      const totalLen = cum[raw.length] || 1;
      const targetStep = 12.0;
      const numSamples = Math.max(120, Math.round(totalLen / targetStep));
      const stepLen = totalLen / numSamples;
      const samples = [];
      let rIdx = 0;
      for (let i = 0; i < numSamples; i++) {
        const dist = i * stepLen;
        while (rIdx < raw.length - 1 && cum[rIdx + 1] < dist) rIdx++;
        const a = raw[rIdx], b = raw[(rIdx + 1) % raw.length];
        const segD = (cum[rIdx + 1] - cum[rIdx]) || 1;
        const u = Math.max(0, Math.min(1, (dist - cum[rIdx]) / segD));
        samples.push([
          a[0] + (b[0] - a[0]) * u,
          a[1] + (b[1] - a[1]) * u,
          a[2] + (b[2] - a[2]) * u
        ]);
      }

      // Compute start/finish frame (~3% along lap) and smoothly level the start/grid/pit straight
      // so starting grid slots, gantries, grandstands & pit complex sit on level ground on EVERY track!
      const sfIdx = Math.min(samples.length - 2, Math.max(2, Math.round((tz.startSampleFrac || 0.03) * samples.length)));
      const pPrev = samples[(sfIdx - 1 + samples.length) % samples.length];
      const pMid = samples[sfIdx];
      const pNext = samples[(sfIdx + 1) % samples.length];
      const sfX = pMid[0], sfZ = pMid[1], sfDy = pMid[2] || 0;
      const dtx = pNext[0] - pPrev[0], dtz = pNext[1] - pPrev[1];
      const tLen = Math.hypot(dtx, dtz) || 1;
      const sfTx = dtx / tLen, sfTz = dtz / tLen;
      const sfNx = -sfTz, sfNz = sfTx;
      const sfRotY = Math.atan2(-sfTz, sfTx);

      // Level spline dy within [-135m, +165m] of start line with a smooth 65m transition ramp
      for (let i = 0; i < samples.length; i++) {
        let di = i - sfIdx;
        if (di > samples.length * 0.5) di -= samples.length;
        if (di < -samples.length * 0.5) di += samples.length;
        const arcD = di * stepLen;
        if (arcD >= -200 && arcD <= 230) {
          let wFlat = 0;
          if (arcD >= -135 && arcD <= 165) wFlat = 1.0;
          else if (arcD < -135) wFlat = Math.max(0, 1.0 - (-135 - arcD) / 65.0);
          else wFlat = Math.max(0, 1.0 - (arcD - 165) / 65.0);
          const sm = wFlat * wFlat * (3 - 2 * wFlat);
          samples[i][2] = samples[i][2] * (1 - sm) + sfDy * sm;
        }
      }

      const startFrame = { idx: sfIdx, x: sfX, z: sfZ, dy: sfDy, tx: sfTx, tz: sfTz, nx: sfNx, nz: sfNz, rotY: sfRotY, stepLen, totalLen };
      const segs = [], pad = tz.trackWidth + 95;
      for (let i = 0; i < samples.length; i++) {
        const a = samples[i], b = samples[(i + 1) % samples.length];
        const u0 = i / samples.length;
        const u1 = ((i + 1) % samples.length) / samples.length;
        const uMid = (i + 0.5) / samples.length;
        const isLooseSeg = this.isCircuitLooseAtU(tz, uMid);
        segs.push({
          x0: a[0], z0: a[1], dy0: a[2],
          x1: b[0], z1: b[1], dy1: b[2],
          u0, u1,
          isLoose: isLooseSeg,
          surfaceType: isLooseSeg ? "loose" : (tz.isRallyTrack ? "loose" : "tarmac"),
          minX: Math.min(a[0], b[0]) - pad, maxX: Math.max(a[0], b[0]) + pad,
          minZ: Math.min(a[1], b[1]) - pad, maxZ: Math.max(a[1], b[1]) + pad,
          idx: i
        });
      }
      tz._circuitLengthM = Math.round(totalLen);

      // Build optional auxiliary tracks/links (e.g. Silverstone National, International, Historic Bridge, Stowe, NE Handling)
      const auxCurves = [];
      if (Array.isArray(tz.auxTracks)) {
        for (const at of tz.auxTracks) {
          if (!at || !at.waypoints || at.waypoints.length < 2) continue;
          const awp = at.waypoints, an = awp.length, closed = !!at.closed;
          const aRaw = [], aSub = 16;
          const segCount = closed ? an : (an - 1);
          for (let i = 0; i < segCount; i++) {
            const p0 = closed ? awp[(i - 1 + an) % an] : awp[Math.max(0, i - 1)];
            const p1 = awp[i];
            const p2 = closed ? awp[(i + 1) % an] : awp[Math.min(an - 1, i + 1)];
            const p3 = closed ? awp[(i + 2) % an] : awp[Math.min(an - 1, i + 2)];
            const y0 = p0[2] || 0, y1 = p1[2] || 0, y2 = p2[2] || 0, y3 = p3[2] || 0;
            for (let s = 0; s < aSub; s++) {
              const t = s / aSub, t2 = t * t, t3 = t2 * t;
              const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
              const z = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
              const dy = 0.5 * ((2 * y1) + (-y0 + y2) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (-y0 + 3 * y1 - 3 * y2 + y3) * t3);
              aRaw.push([x, z, dy]);
            }
          }
          if (!closed) {
            const last = awp[an - 1];
            aRaw.push([last[0], last[1], last[2] || 0]);
          }
          const aSegs = [], aWidth = at.width || 14, aPad = aWidth + 32;
          const aLim = closed ? aRaw.length : (aRaw.length - 1);
          for (let i = 0; i < aLim; i++) {
            const a = aRaw[i], b = aRaw[(i + 1) % aRaw.length];
            aSegs.push({
              x0: a[0], z0: a[1], dy0: a[2],
              x1: b[0], z1: b[1], dy1: b[2],
              minX: Math.min(a[0], b[0]) - aPad, maxX: Math.max(a[0], b[0]) + aPad,
              minZ: Math.min(a[1], b[1]) - aPad, maxZ: Math.max(a[1], b[1]) + aPad
            });
          }
          auxCurves.push({ name: at.name || "Aux Track", closed, width: aWidth, samples: aRaw, segs: aSegs });
        }
      }

      this.gpCircuits.push({ zone: tz, segs, samples, startFrame, auxCurves });
    }
  },


  isCircuitLooseAtU(tz, u) {
    if (!tz || !Array.isArray(tz.looseZones) || tz.looseZones.length === 0) return false;
    const normU = ((u % 1) + 1) % 1;
    for (let i = 0; i < tz.looseZones.length; i++) {
      const z = tz.looseZones[i];
      if (!Array.isArray(z) || z.length < 2) continue;
      if (z[0] <= z[1]) {
        if (normU >= z[0] && normU <= z[1]) return true;
      } else {
        if (normU >= z[0] || normU <= z[1]) return true;
      }
    }
    return false;
  },

  // Fast world-space distance check to any GP/Rally circuit centerline (including auxiliary tracks!)
  getDistanceToAnyCircuit(gx, gz) {
    if (!KK.SMOOTH_TARMAC_ZONES) return Infinity;
    let bestD = Infinity;
    for (let i = 0; i < KK.SMOOTH_TARMAC_ZONES.length; i++) {
      const tz = KK.SMOOTH_TARMAC_ZONES[i];
      const dx = gx - tz.cx, dz = gz - tz.cz;
      const bound = Math.max(tz.rx, tz.rz) + 180;
      if (Math.abs(dx) > bound || Math.abs(dz) > bound) continue;
      const c = Math.cos(-tz.yaw), s = Math.sin(-tz.yaw);
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      if (tz.isGpCircuit && this.gpCircuits) {
        const gp = this.gpCircuits.find((g) => g.zone === tz);
        if (gp) {
          for (let si = 0; si < gp.segs.length; si++) {
            const sg = gp.segs[si];
            if (lx < sg.minX || lx > sg.maxX || lz < sg.minZ || lz > sg.maxZ) continue;
            const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
            const t = l2 > 0 ? Math.max(0, Math.min(1, ((lx - sg.x0) * vx + (lz - sg.z0) * vz) / l2)) : 0;
            const d = Math.hypot(lx - (sg.x0 + vx * t), lz - (sg.z0 + vz * t)) - (tz.trackWidth * 0.5);
            if (d < bestD) bestD = d;
          }
          if (gp.auxCurves) {
            for (let ai = 0; ai < gp.auxCurves.length; ai++) {
              const ac = gp.auxCurves[ai];
              const aHalf = ac.width * 0.5;
              for (let si = 0; si < ac.segs.length; si++) {
                const sg = ac.segs[si];
                if (lx < sg.minX || lx > sg.maxX || lz < sg.minZ || lz > sg.maxZ) continue;
                const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
                const t = l2 > 0 ? Math.max(0, Math.min(1, ((lx - sg.x0) * vx + (lz - sg.z0) * vz) / l2)) : 0;
                const d = Math.hypot(lx - (sg.x0 + vx * t), lz - (sg.z0 + vz * t)) - aHalf;
                if (d < bestD) bestD = d;
              }
            }
          }
        }
      } else {
        const ellR = Math.hypot(lx / tz.rx, lz / tz.rz);
        const d = Math.abs(ellR - 1.0) * ((tz.rx + tz.rz) * 0.5) - (tz.trackWidth * 0.5);
        if (d < bestD) bestD = d;
      }
    }
    return bestD;
  },

  getSmoothTarmacInfo(gx, gz) {
    if (!KK.SMOOTH_TARMAC_ZONES) return null;
    for (const tz of KK.SMOOTH_TARMAC_ZONES) {
      const dx = gx - tz.cx, dz = gz - tz.cz;
      const bound = Math.max(tz.rx, tz.rz) + 180;
      if (Math.abs(dx) > bound || Math.abs(dz) > bound) continue;
      const c = Math.cos(-tz.yaw), s = Math.sin(-tz.yaw);
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;

      const halfTrack = tz.trackWidth * 0.5;
      let distFromTrack = 99999;
      let splineDy = 0;
      let gp = null;
      let onAuxTrack = false;
      let onAuxKerb = false;

      if (tz.isGpCircuit && this.gpCircuits) {
        gp = this.gpCircuits.find((g) => g.zone === tz);
        if (gp) {
          for (let si = 0; si < gp.segs.length; si++) {
            const sg = gp.segs[si];
            if (lx < sg.minX || lx > sg.maxX || lz < sg.minZ || lz > sg.maxZ) continue;
            const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
            const t = l2 > 0 ? Math.max(0, Math.min(1, ((lx - sg.x0) * vx + (lz - sg.z0) * vz) / l2)) : 0;
            const d = Math.hypot(lx - (sg.x0 + vx * t), lz - (sg.z0 + vz * t));
            if (d < distFromTrack) {
              distFromTrack = d;
              splineDy = (sg.dy0 || 0) + ((sg.dy1 || 0) - (sg.dy0 || 0)) * t;
            }
          }
          if (gp.auxCurves) {
            for (let ai = 0; ai < gp.auxCurves.length; ai++) {
              const ac = gp.auxCurves[ai];
              const aHalf = ac.width * 0.5;
              for (let si = 0; si < ac.segs.length; si++) {
                const sg = ac.segs[si];
                if (lx < sg.minX || lx > sg.maxX || lz < sg.minZ || lz > sg.maxZ) continue;
                const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
                const t = l2 > 0 ? Math.max(0, Math.min(1, ((lx - sg.x0) * vx + (lz - sg.z0) * vz) / l2)) : 0;
                const d = Math.hypot(lx - (sg.x0 + vx * t), lz - (sg.z0 + vz * t));
                if (d <= aHalf) {
                  onAuxTrack = true;
                  if (d < distFromTrack) {
                    distFromTrack = d;
                    splineDy = (sg.dy0 || 0) + ((sg.dy1 || 0) - (sg.dy0 || 0)) * t;
                  }
                } else if (d <= aHalf + 2.0) {
                  onAuxKerb = true;
                  if (d < distFromTrack) {
                    distFromTrack = d;
                    splineDy = (sg.dy0 || 0) + ((sg.dy1 || 0) - (sg.dy0 || 0)) * t;
                  }
                } else if (d < distFromTrack) {
                  distFromTrack = d;
                }
              }
            }
          }
        }
      } else {
        const ellR = Math.hypot(lx / tz.rx, lz / tz.rz);
        distFromTrack = Math.abs(ellR - 1.0) * ((tz.rx + tz.rz) * 0.5);
      }

      // Universal Start/Paddock/Grandstand Apron around every circuit's startFrame (prevents floating structures!)
      let startApronBlend = 0;
      let onStartComplex = false;
      let startComplexDy = 0;
      if (gp && gp.startFrame) {
        const sf = gp.startFrame;
        const rdx = lx - sf.x, rdz = lz - sf.z;
        const sAlong = rdx * sf.tx + rdz * sf.tz;
        const sAcross = rdx * sf.nx + rdz * sf.nz;
        const minA = -148, maxA = 175;
        const minC = -(halfTrack + 38), maxC = halfTrack + 52;
        const bMargin = 48;
        if (sAlong > minA - bMargin && sAlong < maxA + bMargin && sAcross > minC - bMargin && sAcross < maxC + bMargin) {
          const oa = sAlong < minA ? (minA - sAlong) : (sAlong > maxA ? (sAlong - maxA) : 0);
          const oc = sAcross < minC ? (minC - sAcross) : (sAcross > maxC ? (sAcross - maxC) : 0);
          const uA = Math.max(0, 1.0 - Math.hypot(oa, oc) / bMargin);
          startApronBlend = uA * uA * (3 - 2 * uA);
          onStartComplex = (oa === 0 && oc === 0);
          startComplexDy = sf.dy;
        }
      }

      // Flat open WWII airfield plateau for Silverstone complex so all infields & aux circuits are smoothly level!
      let airfieldBlend = 0;
      if (tz.isAirfieldComplex) {
        const airR = Math.hypot(lx / (tz.rx * 1.02), lz / (tz.rz * 1.02));
        if (airR < 1.18) {
          const uAir = airR <= 1.0 ? 1.0 : Math.max(0, 1.0 - (airR - 1.0) / 0.18);
          airfieldBlend = uAir * uAir * (3 - 2 * uAir);
        }
      }

      const pr = tz.paddockRect || null;
      const onSkidpad = pr
        ? (lx > pr.minX && lx < pr.maxX && lz > pr.minZ && lz < pr.maxZ)
        : (!tz.isGpCircuit && Math.abs(lx) < 95 && Math.abs(lz) < 65);
      const onAccess = !tz.isGpCircuit && (lx >= 0 && lx <= tz.rx + 18 && Math.abs(lz) <= 9.5);
      const onTrack = distFromTrack <= halfTrack || onAuxTrack;
      const onKerb = !onTrack && (distFromTrack <= (halfTrack + 2.2) || onAuxKerb);

      // Tighter shoulder corridor on Nordschleife & Tropika Rally so surrounding hills & valleys stay dramatic!
      const isHillyCircuit = !!(tz.isNordschleife || tz.isRallyTrack);
      const gpFlatApron = tz.isGpCircuit ? (halfTrack + (isHillyCircuit ? 12.0 : 54.0)) : (halfTrack + 2.0);
      const gpBlendOuter = tz.isGpCircuit ? (halfTrack + (isHillyCircuit ? 52.0 : 118.0)) : (halfTrack + 36.0);
      const prBlend = pr ? (pr.blend || 80) : 0;
      const inPaddockSkirt = !!(pr && lx > pr.minX - prBlend && lx < pr.maxX + prBlend && lz > pr.minZ - prBlend && lz < pr.maxZ + prBlend);
      const onShoulder = distFromTrack <= gpBlendOuter || inPaddockSkirt || startApronBlend > 0.001 || airfieldBlend > 0.001 || (!tz.isGpCircuit && Math.abs(lx) < 135 && Math.abs(lz) < 105);

      if (onTrack || onKerb || onSkidpad || onAccess || onShoulder) {
        let blend = 0;
        if (onTrack || onKerb || onSkidpad || onAccess || onStartComplex || distFromTrack <= gpFlatApron || airfieldBlend >= 0.999) blend = 1.0;
        else {
          const dTrack = Math.max(0, distFromTrack - gpFlatApron);
          const uT = Math.max(0, 1.0 - dTrack / Math.max(1.0, gpBlendOuter - gpFlatApron));
          let uS = 0;
          if (pr) {
            const dxP = Math.max(0, Math.max(pr.minX - lx, lx - pr.maxX));
            const dzP = Math.max(0, Math.max(pr.minZ - lz, lz - pr.maxZ));
            uS = Math.max(0, 1.0 - Math.hypot(dxP, dzP) / prBlend);
          } else if (!tz.isGpCircuit) {
            const dSkid = Math.max(Math.max(0, Math.abs(lx) - 95), Math.max(0, Math.abs(lz) - 65));
            uS = Math.max(0, 1.0 - dSkid / 40.0);
          }
          const u = Math.max(uT, uS);
          blend = Math.max(u * u * (3 - 2 * u), startApronBlend, airfieldBlend);
        }
        let effectiveDy = (onSkidpad || inPaddockSkirt || tz.isAirfieldComplex) ? 0 : splineDy;
        if (startApronBlend > 0.001 && !onTrack && !onKerb) {
          effectiveDy = effectiveDy * (1 - startApronBlend) + startComplexDy * startApronBlend;
        }
        let segLoose = false;
        if (gp && gp.segs && distFromTrack <= halfTrack + 2.5) {
          let bestSegD = Infinity;
          for (let si = 0; si < gp.segs.length; si++) {
            const sg = gp.segs[si];
            if (lx < sg.minX || lx > sg.maxX || lz < sg.minZ || lz > sg.maxZ) continue;
            const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
            const t = l2 > 0 ? Math.max(0, Math.min(1, ((lx - sg.x0) * vx + (lz - sg.z0) * vz) / l2)) : 0;
            const d = Math.hypot(lx - (sg.x0 + vx * t), lz - (sg.z0 + vz * t));
            if (d < bestSegD) {
              bestSegD = d;
              segLoose = !!sg.isLoose;
            }
          }
        }
        const isLoosePatch = !onAuxTrack && (segLoose || this.isCircuitLooseAtU(tz, ((Math.atan2(lz, lx) + Math.PI) / (Math.PI * 2))));
        return {
          zone: tz,
          onTrack: onTrack || onSkidpad || onAccess,
          onCenterLine: (distFromTrack < 0.75) && (Math.floor((Math.atan2(lz, lx) + Math.PI) * 32) % 2 === 0),
          onKerb,
          isLoose: isLoosePatch,
          surfaceType: (onTrack && isLoosePatch) ? "loose" : "tarmac",
          blend,
          targetY: (tz._baseH || 10.0) + effectiveDy
        };
      }
    }
    return null;
  },

  updateGpTrafficLights(litCountOrSec, isGreenOrTz = null, tzOpt = null) {
    let litCount = 0, isGreen = false, tz = tzOpt;
    if (typeof isGreenOrTz === "boolean") {
      litCount = Math.max(0, Math.min(5, Math.floor(litCountOrSec || 0)));
      isGreen = isGreenOrTz;
    } else {
      // Legacy fallback: (secInMin, tz)
      tz = isGreenOrTz;
      const secInMin = litCountOrSec || 0;
      isGreen = (secInMin >= 50.0);
      const inSeq = (secInMin >= 45.0 && secInMin < 50.0);
      litCount = inSeq ? Math.min(5, Math.floor(secInMin - 45.0) + 1) : 5;
    }
    const mats = (tz && tz._startLightMats) ? tz._startLightMats : this.gpStartLightMats;
    if (!mats || mats.length < 5) return;
    for (let i = 0; i < 5; i++) {
      if (isGreen) mats[i].color.setHex(0x22ff55);
      else if (litCount > 0) mats[i].color.setHex(i < litCount ? 0xff1e2a : 0x241012);
      else mats[i].color.setHex(0x241012);
    }
  },

  updateGpCheckpointColors(nextCpIdx, lapActive, tz = null, reverseDir = false) {
    const mats = (tz && tz._checkpointMats) ? tz._checkpointMats : this.gpCheckpointMats;
    if (!mats) return;
    const n = mats.length;
    for (let i = 0; i < n; i++) {
      if (!lapActive) {
        mats[i].color.setHex(0x00c8e6);
        continue;
      }
      const orderIdx = reverseDir ? (n - 1 - i) : i;
      if (orderIdx < nextCpIdx) mats[i].color.setHex(0x22ff55);
      else if (orderIdx === nextCpIdx) mats[i].color.setHex(0xffd166);
      else mats[i].color.setHex(0x0088aa);
    }
  },

  updateGpLeaderboard(entries = [], lightStatus = "RED — WAIT FOR GREEN", tz = null) {
    const lb = (tz && tz._leaderboard) ? tz._leaderboard : this.gpLeaderboard;
    if (!lb) return;
    const key = lightStatus + "|" + (entries || []).map((e) => `${e.callsign}:${e.carName}:${e.timeSec}`).join(",");
    if (lb.lastKey === key) return;
    lb.lastKey = key;

    const cv = lb.canvas;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;

    ctx.fillStyle = "#0a0f17";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = (tz && tz.isRallyTrack) ? "#f97316" : "#e63946";
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, W - 12, H - 12);

    ctx.fillStyle = "#161f2e";
    ctx.fillRect(14, 14, W - 28, 76);
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 30px monospace";
    ctx.textAlign = "left";
    const titleStr = (lb.title || "ZOLOTOY GP").toUpperCase();
    ctx.fillText(`🏁 ${titleStr} — TOP 5`, 32, 62, W - 400);

    const isGrn = lightStatus.indexOf("GREEN") >= 0;
    ctx.fillStyle = isGrn ? "#16a34a" : "#b91c1c";
    ctx.fillRect(W - 350, 24, 322, 54);
    ctx.fillStyle = "#ffffff";
    let statusFontPx = 22;
    ctx.font = `900 ${statusFontPx}px monospace`;
    while (statusFontPx > 12 && ctx.measureText(lightStatus).width > 300) {
      statusFontPx -= 1;
      ctx.font = `900 ${statusFontPx}px monospace`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(lightStatus, W - 189, 51, 304);
    ctx.textBaseline = "alphabetic";

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "left";
    ctx.fillText("POS", 34, 128);
    ctx.fillText("DRIVER", 118, 128);
    ctx.fillText("VEHICLE", 420, 128);
    ctx.textAlign = "right";
    ctx.fillText("TIME", W - 36, 128);

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(28, 142); ctx.lineTo(W - 28, 142); ctx.stroke();

    const rowCols = ["#ffd166", "#e2e8f0", "#fb923c", "#38bdf8", "#a7f3d0"];
    for (let r = 0; r < 5; r++) {
      const y = 198 + r * 62;
      ctx.fillStyle = (r % 2 === 0) ? "rgba(30, 41, 59, 0.55)" : "rgba(15, 23, 42, 0.55)";
      ctx.fillRect(24, y - 40, W - 48, 52);

      const e = entries && entries[r];
      ctx.font = "900 28px monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = rowCols[r];
      ctx.fillText(`#${r + 1}`, 36, y - 4);

      if (e) {
        const mm = Math.floor(e.timeSec / 60);
        const ss = (e.timeSec % 60).toFixed(2).padStart(5, "0");
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(String(e.callsign || "DRIVER").slice(0, 14), 118, y - 4);
        ctx.fillStyle = "#93c5fd";
        ctx.font = "bold 24px monospace";
        ctx.fillText(String(e.carName || e.vehicleId || "CAR").slice(0, 20), 420, y - 5);
        ctx.fillStyle = rowCols[r];
        ctx.font = "900 28px monospace";
        ctx.textAlign = "right";
        ctx.fillText(`${mm}:${ss}`, W - 36, y - 4);
      } else {
        ctx.fillStyle = "#475569";
        ctx.font = "bold 24px monospace";
        ctx.fillText("--- VACANT SLOT ---", 118, y - 5);
        ctx.textAlign = "right";
        ctx.fillText("--:--.--", W - 36, y - 5);
      }
    }
    lb.tex.needsUpdate = true;
  },

  _buildTarmacDetails() {
    const matPillar = new THREE.MeshStandardMaterial({ color: 0xe6ebef, roughness: 0.48, metalness: 0.28 });
    const matSteel  = new THREE.MeshStandardMaterial({ color: 0x38414a, roughness: 0.45, metalness: 0.65 });
    const matBanner = new THREE.MeshStandardMaterial({ color: 0x0088cc, roughness: 0.42 });
    const matWarn   = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.60 });
    const matStand  = new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.78 });
    const matConc   = new THREE.MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.84 });
    const matRedGP  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.44 });
    const matWhtGP  = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.48 });
    const matDarkGP = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.78 });
    const matGlass  = new THREE.MeshStandardMaterial({ color: 0x2ec4e6, emissive: 0x0e5c73, emissiveIntensity: 0.72, roughness: 0.16, metalness: 0.72 });
    const matRedLit = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const matCyanL  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matAmberL = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matSeatCols = [
      new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x219ebc, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xf1faee, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.65 })
    ];

    const makeBoardTex = (text, bg = "#f8fafc", fg = "#11161c", accent = "#d62828", canvasW = 512, canvasH = 128) => {
      const cv = document.createElement("canvas");
      cv.width = canvasW; cv.height = canvasH;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, canvasW, canvasH);
      const barH = Math.max(12, Math.round(canvasH * 0.14));
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, canvasW, barH);
      ctx.fillRect(0, canvasH - barH, canvasW, barH);
      ctx.fillStyle = fg;
      const padX = Math.round(canvasW * 0.07);
      const maxTextW = canvasW - padX * 2;
      let fontPx = Math.round(canvasH * 0.46);
      ctx.font = `900 ${fontPx}px monospace`;
      while (fontPx > 16 && ctx.measureText(text).width > maxTextW) {
        fontPx -= 2;
        ctx.font = `900 ${fontPx}px monospace`;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, canvasW * 0.5, canvasH * 0.52, maxTextW);
      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 4;
      return tex;
    };

    const brakeMats = {
      150: new THREE.MeshBasicMaterial({ map: makeBoardTex("150", "#ffffff", "#111111", "#e63946", 256, 128) }),
      100: new THREE.MeshBasicMaterial({ map: makeBoardTex("100", "#ffffff", "#111111", "#ffb703", 256, 128) }),
      50:  new THREE.MeshBasicMaterial({ map: makeBoardTex("50",  "#ffffff", "#111111", "#d62828", 256, 128) })
    };
    const sponsorMats = [
      new THREE.MeshBasicMaterial({ map: makeBoardTex("KRASNY-RING GP", "#141922", "#ffd166", "#e63946", 512, 128) }),
      new THREE.MeshBasicMaterial({ map: makeBoardTex("KUROGANE R-SPEC", "#121820", "#ffffff", "#ffb703", 512, 128) }),
      new THREE.MeshBasicMaterial({ map: makeBoardTex("VALKYRIE ARAMID", "#1a1420", "#ff4d6d", "#00e5ff", 512, 128) }),
      new THREE.MeshBasicMaterial({ map: makeBoardTex("VOLGAWORKS", "#102430", "#9cf6ff", "#2de08b", 512, 128) })
    ];
    const startBannerMat = new THREE.MeshBasicMaterial({ map: makeBoardTex("KRASNY-RING GP", "#141820", "#ffffff", "#e63946", 1024, 128) });

    this.gpFloodlights = [];
    const floodLampMat = new THREE.MeshStandardMaterial({ color: 0xfff3cc, emissive: 0xffd275, emissiveIntensity: 0.35, roughness: 0.25 });
    const floodConeMat = new THREE.MeshBasicMaterial({ color: 0xffe49e, transparent: true, opacity: 0.14, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });

    if (KK.SMOOTH_TARMAC_ZONES) {
      for (const tz of KK.SMOOTH_TARMAC_ZONES) {
        const baseH = tz._baseH || 10;
        const cw = Math.cos(tz.yaw || 0), sw = Math.sin(tz.yaw || 0);
        const toWorld = (lx, lz) => [tz.cx + lx * cw - lz * sw, tz.cz + lx * sw + lz * cw];
        const relYAt = (lx, lz) => {
          const [wx, wz] = toWorld(lx, lz);
          return this.getBaseHeight(wx, wz) - baseH;
        };

        const tGrp = new THREE.Group();
        tGrp.position.set(tz.cx, baseH, tz.cz);
        tGrp.rotation.y = -tz.yaw;

        if (!tz.isGpCircuit) {
          const g = new THREE.Group();
          g.position.set(tz.rx, 0, 0);
          g.rotation.y = Math.PI * 0.5;
          for (const sx of [-9.5, 9.5]) {
            const p = new THREE.Mesh(new THREE.BoxGeometry(1.0, 9.5, 1.0), matPillar);
            p.position.set(sx, 4.75, 0); g.add(p);
          }
          const top = new THREE.Mesh(new THREE.BoxGeometry(21.2, 2.2, 1.4), matBanner);
          top.position.set(0, 9.2, 0); g.add(top);
          tGrp.add(g);
          this.rootGroup.add(tGrp);
          continue;
        }

        const gp = this.gpCircuits ? this.gpCircuits.find((x) => x.zone === tz) : null;
        const halfT = (tz.trackWidth || 20.0) * 0.5;

        // 0. 3D RACETRACK ROAD MODEL WITH FULL 3D ELEVATION PROFILE (dy) & KERBS!
        if (gp && gp.samples && gp.samples.length > 8) {
          const S = gp.samples;
          const N = S.length;

          const rcv = document.createElement("canvas");
          rcv.width = 256; rcv.height = 256;
          const rctx = rcv.getContext("2d");
          let rsd = tz.isRallyTrack ? 8191 : 5151;
          const rrnd = () => { rsd = (Math.imul(rsd, 1664525) + 1013904223) >>> 0; return rsd / 4294967296; };
          if (tz.isRallyTrack) {
            rctx.fillStyle = "#7c5236";
            rctx.fillRect(0, 0, 256, 256);
            for (let i = 0; i < 2800; i++) {
              const d = Math.floor(rrnd() * 34) - 17;
              rctx.fillStyle = `rgb(${124 + d},${82 + d},${54 + Math.floor(d * 0.7)})`;
              rctx.fillRect(rrnd() * 256, rrnd() * 256, 3, 2);
            }
            rctx.fillStyle = "rgba(56,34,20,0.42)";
            rctx.fillRect(54, 0, 38, 256);
            rctx.fillRect(164, 0, 38, 256);
            rctx.fillStyle = "#fb923c";
            rctx.fillRect(4, 0, 6, 256);
            rctx.fillRect(246, 0, 6, 256);
          } else {
            rctx.fillStyle = "#1d2026";
            rctx.fillRect(0, 0, 256, 256);
            for (let i = 0; i < 2400; i++) {
              const v = 24 + Math.floor(rrnd() * 20);
              rctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
              rctx.fillRect(rrnd() * 256, rrnd() * 256, 2, 2);
            }
            rctx.fillStyle = "rgba(8,10,14,0.34)";
            rctx.fillRect(58, 0, 34, 256);
            rctx.fillRect(164, 0, 34, 256);
            rctx.fillStyle = "#f1f5f9";
            rctx.fillRect(6, 0, 7, 256);
            rctx.fillRect(243, 0, 7, 256);
          }
          const raceTex = new THREE.CanvasTexture(rcv);
          raceTex.wrapS = raceTex.wrapT = THREE.RepeatWrapping;
          raceTex.anisotropy = 2;

          const kcv = document.createElement("canvas");
          kcv.width = 128; kcv.height = 128;
          const kctx = kcv.getContext("2d");
          kctx.fillStyle = "#d62828"; kctx.fillRect(0, 0, 128, 64);
          kctx.fillStyle = "#f4f7fa"; kctx.fillRect(0, 64, 128, 64);
          kctx.fillStyle = "rgba(0,0,0,0.18)"; kctx.fillRect(0, 0, 14, 128);
          const kerbTex = new THREE.CanvasTexture(kcv);
          kerbTex.wrapS = kerbTex.wrapT = THREE.RepeatWrapping;
          kerbTex.anisotropy = 2;

          const matRaceRoad = new THREE.MeshLambertMaterial({
            map: raceTex,
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -6,
            polygonOffsetUnits: -6
          });
          const matRaceKerb = new THREE.MeshLambertMaterial({
            map: kerbTex,
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -8,
            polygonOffsetUnits: -8
          });

          const tPos = [], tUv = [], tIdx = [];
          const lPos = [], lUv = [], lIdx = [];
          const kPos = [], kUv = [], kIdx = [];
          const kerbW = 2.2;
          let cumDist = 0;

          const normX = new Float32Array(N), normZ = new Float32Array(N);
          for (let i = 0; i < N; i++) {
            const p0 = S[(i - 1 + N) % N], p2 = S[(i + 1) % N];
            const dx = p2[0] - p0[0], dz = p2[1] - p0[1];
            const l = Math.hypot(dx, dz) || 1;
            normX[i] = -dz / l;
            normZ[i] = dx / l;
          }

          const pushRaceQuad = (pos, uv, idx, ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, v0, v1) => {
            const b = pos.length / 3;
            pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz);
            uv.push(0, v0, 1, v0, 0, v1, 1, v1);
            idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          };

          const isNearAnyAux = (px, pz, padExtra = 4.5) => {
            if (!gp.auxCurves || gp.auxCurves.length === 0) return false;
            for (let ai = 0; ai < gp.auxCurves.length; ai++) {
              const ac = gp.auxCurves[ai];
              const lim = ac.width * 0.5 + padExtra;
              for (let si = 0; si < ac.segs.length; si++) {
                const sg = ac.segs[si];
                if (px < sg.minX - padExtra || px > sg.maxX + padExtra || pz < sg.minZ - padExtra || pz > sg.maxZ + padExtra) continue;
                const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
                const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - sg.x0) * vx + (pz - sg.z0) * vz) / l2)) : 0;
                if (Math.hypot(px - (sg.x0 + vx * t), pz - (sg.z0 + vz * t)) < lim) return true;
              }
            }
            return false;
          };

          const isNearMainTrack = (px, pz, padExtra = 4.5) => {
            const lim = halfT + padExtra;
            for (let si = 0; si < gp.segs.length; si++) {
              const sg = gp.segs[si];
              if (px < sg.minX || px > sg.maxX || pz < sg.minZ || pz > sg.maxZ) continue;
              const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
              const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - sg.x0) * vx + (pz - sg.z0) * vz) / l2)) : 0;
              if (Math.hypot(px - (sg.x0 + vx * t), pz - (sg.z0 + vz * t)) < lim) return true;
            }
            return false;
          };

          for (let i = 0; i < N; i++) {
            const j = (i + 1) % N;
            const p0 = S[i], p1 = S[j];
            const dy0 = p0[2] || 0;
            const dy1 = p1[2] || 0;
            const segL = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], dy1 - dy0);
            const v0 = cumDist / 14.0, v1 = (cumDist + segL) / 14.0;
            const kv0 = cumDist / 4.5, kv1 = (cumDist + segL) / 4.5;
            cumDist += segL;

            const l0x = p0[0] - normX[i] * halfT, l0z = p0[1] - normZ[i] * halfT;
            const r0x = p0[0] + normX[i] * halfT, r0z = p0[1] + normZ[i] * halfT;
            const l1x = p1[0] - normX[j] * halfT, l1z = p1[1] - normZ[j] * halfT;
            const r1x = p1[0] + normX[j] * halfT, r1z = p1[1] + normZ[j] * halfT;

            const segUMid = (i + 0.5) / N;
            const isSegLoose = this.isCircuitLooseAtU(tz, segUMid);
            if (isSegLoose) {
              pushRaceQuad(
                lPos, lUv, lIdx,
                l0x, dy0 + 0.095, l0z,
                r0x, dy0 + 0.095, r0z,
                l1x, dy1 + 0.095, l1z,
                r1x, dy1 + 0.095, r1z,
                v0, v1
              );
            } else {
              pushRaceQuad(
                tPos, tUv, tIdx,
                l0x, dy0 + 0.085, l0z,
                r0x, dy0 + 0.085, r0z,
                l1x, dy1 + 0.085, l1z,
                r1x, dy1 + 0.085, r1z,
                v0, v1
              );
            }

            // Open kerb mouths cleanly wherever an auxiliary track / pit lane branches off!
            const kl0x = p0[0] - normX[i] * (halfT + kerbW), kl0z = p0[1] - normZ[i] * (halfT + kerbW);
            const kl1x = p1[0] - normX[j] * (halfT + kerbW), kl1z = p1[1] - normZ[j] * (halfT + kerbW);
            if (!isNearAnyAux((kl0x + kl1x) * 0.5, (kl0z + kl1z) * 0.5, 4.5)) {
              pushRaceQuad(
                kPos, kUv, kIdx,
                kl0x, dy0 + 0.155, kl0z,
                l0x,  dy0 + 0.095, l0z,
                kl1x, dy1 + 0.155, kl1z,
                l1x,  dy1 + 0.095, l1z,
                kv0, kv1
              );
            }

            const kr0x = p0[0] + normX[i] * (halfT + kerbW), kr0z = p0[1] + normZ[i] * (halfT + kerbW);
            const kr1x = p1[0] + normX[j] * (halfT + kerbW), kr1z = p1[1] + normZ[j] * (halfT + kerbW);
            if (!isNearAnyAux((kr0x + kr1x) * 0.5, (kr0z + kr1z) * 0.5, 4.5)) {
              pushRaceQuad(
                kPos, kUv, kIdx,
                r0x,  dy0 + 0.095, r0z,
                kr0x, dy0 + 0.155, kr0z,
                r1x,  dy1 + 0.095, r1z,
                kr1x, dy1 + 0.155, kr1z,
                kv0, kv1
              );
            }
          }

          const tGeo = new THREE.BufferGeometry();
          tGeo.setAttribute("position", new THREE.Float32BufferAttribute(tPos, 3));
          tGeo.setAttribute("uv", new THREE.Float32BufferAttribute(tUv, 2));
          tGeo.setIndex(tIdx);
          tGeo.computeVertexNormals();
          const tMesh = new THREE.Mesh(tGeo, matRaceRoad);
          tMesh.frustumCulled = false;
          tGrp.add(tMesh);

          if (lPos.length > 0) {
            const lcv = document.createElement("canvas");
            lcv.width = 256; lcv.height = 256;
            const lctx = lcv.getContext("2d");
            lctx.fillStyle = "#875c3c";
            lctx.fillRect(0, 0, 256, 256);
            let lsd = 4421;
            const lrnd = () => { lsd = (Math.imul(lsd, 1664525) + 1013904223) >>> 0; return lsd / 4294967296; };
            for (let k = 0; k < 2600; k++) {
              const d = Math.floor(lrnd() * 36) - 18;
              lctx.fillStyle = `rgb(${135 + d},${92 + d},${60 + Math.floor(d * 0.7)})`;
              lctx.fillRect(lrnd() * 256, lrnd() * 256, 3, 2);
            }
            const looseTex = new THREE.CanvasTexture(lcv);
            looseTex.wrapS = looseTex.wrapT = THREE.RepeatWrapping;
            looseTex.anisotropy = 2;
            const matLooseRoad = new THREE.MeshLambertMaterial({
              map: looseTex,
              side: THREE.DoubleSide,
              polygonOffset: true,
              polygonOffsetFactor: -6.5,
              polygonOffsetUnits: -6.5
            });
            const lGeo = new THREE.BufferGeometry();
            lGeo.setAttribute("position", new THREE.Float32BufferAttribute(lPos, 3));
            lGeo.setAttribute("uv", new THREE.Float32BufferAttribute(lUv, 2));
            lGeo.setIndex(lIdx);
            lGeo.computeVertexNormals();
            const lMesh = new THREE.Mesh(lGeo, matLooseRoad);
            lMesh.frustumCulled = false;
            tGrp.add(lMesh);
          }

          const kGeo = new THREE.BufferGeometry();
          kGeo.setAttribute("position", new THREE.Float32BufferAttribute(kPos, 3));
          kGeo.setAttribute("uv", new THREE.Float32BufferAttribute(kUv, 2));
          kGeo.setIndex(kIdx);
          kGeo.computeVertexNormals();
          const kMesh = new THREE.Mesh(kGeo, matRaceKerb);
          kMesh.frustumCulled = false;
          tGrp.add(kMesh);

          // Auxiliary Silverstone tracks/links (seamless junction-matched asphalt, zero crossing edge lines or kerbs!)
          if (gp.auxCurves && gp.auxCurves.length > 0) {
            const acv = document.createElement("canvas");
            acv.width = 256; acv.height = 256;
            const actx = acv.getContext("2d");
            actx.fillStyle = "#1d2026";
            actx.fillRect(0, 0, 256, 256);
            for (let i = 0; i < 2200; i++) {
              const v = 24 + Math.floor(rrnd() * 20);
              actx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
              actx.fillRect(rrnd() * 256, rrnd() * 256, 2, 2);
            }
            actx.fillStyle = "rgba(8,10,14,0.28)";
            actx.fillRect(62, 0, 30, 256);
            actx.fillRect(164, 0, 30, 256);
            const auxRaceTex = new THREE.CanvasTexture(acv);
            auxRaceTex.wrapS = auxRaceTex.wrapT = THREE.RepeatWrapping;
            auxRaceTex.anisotropy = 2;

            const matAuxRoad = new THREE.MeshLambertMaterial({
              map: auxRaceTex,
              side: THREE.DoubleSide,
              polygonOffset: true,
              polygonOffsetFactor: -5.5,
              polygonOffsetUnits: -5.5
            });
            const matAuxKerb = new THREE.MeshLambertMaterial({
              map: kerbTex,
              side: THREE.DoubleSide,
              polygonOffset: true,
              polygonOffsetFactor: -7,
              polygonOffsetUnits: -7
            });
            const aPos = [], aUv = [], aIdx = [];
            const akPos = [], akUv = [], akIdx = [];
            for (const ac of gp.auxCurves) {
              const AS = ac.samples;
              const AN = AS.length;
              if (AN < 2) continue;
              const aHalf = ac.width * 0.5;
              const aKerbW = 1.6;
              const aNormX = new Float32Array(AN), aNormZ = new Float32Array(AN);
              for (let i = 0; i < AN; i++) {
                const p0 = ac.closed ? AS[(i - 1 + AN) % AN] : AS[Math.max(0, i - 1)];
                const p2 = ac.closed ? AS[(i + 1) % AN] : AS[Math.min(AN - 1, i + 1)];
                const dx = p2[0] - p0[0], dz = p2[1] - p0[1];
                const l = Math.hypot(dx, dz) || 1;
                aNormX[i] = -dz / l;
                aNormZ[i] = dx / l;
              }
              let aCum = 0;
              const segLim = ac.closed ? AN : (AN - 1);
              for (let i = 0; i < segLim; i++) {
                const j = (i + 1) % AN;
                const p0 = AS[i], p1 = AS[j];
                const dy0 = tz.isAirfieldComplex ? 0 : (p0[2] || 0);
                const dy1 = tz.isAirfieldComplex ? 0 : (p1[2] || 0);
                const segL = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], dy1 - dy0);
                const v0 = aCum / 14.0, v1 = (aCum + segL) / 14.0;
                const kv0 = aCum / 4.5, kv1 = (aCum + segL) / 4.5;
                aCum += segL;

                const l0x = p0[0] - aNormX[i] * aHalf, l0z = p0[1] - aNormZ[i] * aHalf;
                const r0x = p0[0] + aNormX[i] * aHalf, r0z = p0[1] + aNormZ[i] * aHalf;
                const l1x = p1[0] - aNormX[j] * aHalf, l1z = p1[1] - aNormZ[j] * aHalf;
                const r1x = p1[0] + aNormX[j] * aHalf, r1z = p1[1] + aNormZ[j] * aHalf;

                pushRaceQuad(
                  aPos, aUv, aIdx,
                  l0x, dy0 + 0.080, l0z,
                  r0x, dy0 + 0.080, r0z,
                  l1x, dy1 + 0.080, l1z,
                  r1x, dy1 + 0.080, r1z,
                  v0, v1
                );

                // Add kerbs only cleanly outside the main GP circuit merge mouths!
                const kl0x = p0[0] - aNormX[i] * (aHalf + aKerbW), kl0z = p0[1] - aNormZ[i] * (aHalf + aKerbW);
                const kl1x = p1[0] - aNormX[j] * (aHalf + aKerbW), kl1z = p1[1] - aNormZ[j] * (aHalf + aKerbW);
                if (ac.closed || !isNearMainTrack((kl0x + kl1x) * 0.5, (kl0z + kl1z) * 0.5, 4.5)) {
                  pushRaceQuad(
                    akPos, akUv, akIdx,
                    kl0x, dy0 + 0.140, kl0z,
                    l0x,  dy0 + 0.085, l0z,
                    kl1x, dy1 + 0.140, kl1z,
                    l1x,  dy1 + 0.085, l1z,
                    kv0, kv1
                  );
                }
                const kr0x = p0[0] + aNormX[i] * (aHalf + aKerbW), kr0z = p0[1] + aNormZ[i] * (aHalf + aKerbW);
                const kr1x = p1[0] + aNormX[j] * (aHalf + aKerbW), kr1z = p1[1] + aNormZ[j] * (aHalf + aKerbW);
                if (ac.closed || !isNearMainTrack((kr0x + kr1x) * 0.5, (kr0z + kr1z) * 0.5, 4.5)) {
                  pushRaceQuad(
                    akPos, akUv, akIdx,
                    r0x,  dy0 + 0.085, r0z,
                    kr0x, dy0 + 0.140, kr0z,
                    r1x,  dy1 + 0.085, r1z,
                    kr1x, dy1 + 0.140, kr1z,
                    kv0, kv1
                  );
                }
              }
            }
            if (aPos.length > 0) {
              const aGeo = new THREE.BufferGeometry();
              aGeo.setAttribute("position", new THREE.Float32BufferAttribute(aPos, 3));
              aGeo.setAttribute("uv", new THREE.Float32BufferAttribute(aUv, 2));
              aGeo.setIndex(aIdx);
              aGeo.computeVertexNormals();
              const aMesh = new THREE.Mesh(aGeo, matAuxRoad);
              aMesh.frustumCulled = false;
              tGrp.add(aMesh);
            }
            if (akPos.length > 0) {
              const akGeo = new THREE.BufferGeometry();
              akGeo.setAttribute("position", new THREE.Float32BufferAttribute(akPos, 3));
              akGeo.setAttribute("uv", new THREE.Float32BufferAttribute(akUv, 2));
              akGeo.setIndex(akIdx);
              akGeo.computeVertexNormals();
              const akMesh = new THREE.Mesh(akGeo, matAuxKerb);
              akMesh.frustumCulled = false;
              tGrp.add(akMesh);
            }
          }
        }

        // 1. ILLUMINATED START/FINISH GANTRY ALIGNED TO EXACT SPLINE CENTERLINE & LEVEL START APRON!
        const shortTrackTitle = tz.shortTitle || (tz.isRallyTrack ? "TROPIKA RALLY" : (tz.isNordschleife ? "ZOLOTOY RING" : "ZOLOTOY GP"));
        const trackBannerMat = new THREE.MeshBasicMaterial({ map: makeBoardTex(shortTrackTitle, "#141820", "#ffffff", tz.isRallyTrack ? "#f97316" : "#e63946", 1024, 128) });
        let sfX = -260, sfZ = -524, sfDy = 0, sfRotY = 0;
        let sfTx = 1, sfTz = 0, sfNx = 0, sfNz = 1;
        if (gp && gp.startFrame) {
          sfX = gp.startFrame.x;
          sfZ = gp.startFrame.z;
          sfDy = gp.startFrame.dy;
          sfTx = gp.startFrame.tx;
          sfTz = gp.startFrame.tz;
          sfNx = gp.startFrame.nx;
          sfNz = gp.startFrame.nz;
          sfRotY = gp.startFrame.rotY;
        }
        {
          tz.startX = tz.cx + sfX * cw - sfZ * sw;
          tz.startZ = tz.cz + sfX * sw + sfZ * cw;
          const wDirX = sfTx * cw - sfTz * sw;
          const wDirZ = sfTx * sw + sfTz * cw;
          tz.startDirX = wDirX;
          tz.startDirZ = wDirZ;
          tz.startYaw = Math.atan2(wDirX, wDirZ);
          // Interactive Glowing Floating Start Circle (16m behind start line on Pole Position)
          tz.startCircleX = tz.startX - wDirX * 16.0;
          tz.startCircleZ = tz.startZ - wDirZ * 16.0;
          if (gp && gp.samples && gp.samples.length > 4) {
            tz.navPts = [];
            for (let si = 0; si < gp.samples.length; si++) {
              const sp = gp.samples[si];
              tz.navPts.push({
                x: tz.cx + sp[0] * cw - sp[1] * sw,
                z: tz.cz + sp[0] * sw + sp[1] * cw,
                y: baseH + (sp[2] || 0)
              });
            }
          }
        }

        const sfGrp = new THREE.Group();
        sfGrp.position.set(sfX, sfDy, sfZ);
        sfGrp.rotation.y = sfRotY;

        // Glowing Floating Start Circle on Pole Position (-16m behind start line) — raised with polygonOffset for long-range visibility!
        {
          const scRingGeo = new THREE.RingGeometry(4.8, 6.2, 32);
          scRingGeo.rotateX(-Math.PI * 0.5);
          const scRingMat = new THREE.MeshBasicMaterial({
            color: 0x00f5d4, transparent: true, opacity: 0.92, side: THREE.DoubleSide,
            polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -14
          });
          const scRing = new THREE.Mesh(scRingGeo, scRingMat);
          scRing.position.set(-16.0, 0.30, 0);
          sfGrp.add(scRing);
          const scHaloGeo = new THREE.CylinderGeometry(5.5, 5.5, 1.55, 24, 1, true);
          const scHaloMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
          const scHalo = new THREE.Mesh(scHaloGeo, scHaloMat);
          scHalo.position.set(-16.0, 1.05, 0);
          sfGrp.add(scHalo);
        }

        // Crystal-Clear Glowing Directional Path Chevrons along the entire circuit (raised + polygonOffset so visible from afar!)
        if (gp && gp.samples && gp.samples.length > 16) {
          const S = gp.samples;
          const N = S.length;
          const chevMats = [];
          const _cd = new THREE.Object3D();
          for (let i = 0; i < N; i += 6) {
            const p0 = S[i], p1 = S[(i + 1) % N];
            const dtx = p1[0] - p0[0], dtz = p1[1] - p0[1];
            const ang = Math.atan2(dtx, dtz);
            const cy = (p0[2] || 0) + 0.28;
            _cd.position.set(p0[0], cy, p0[1]);
            _cd.rotation.set(0, ang, 0);
            _cd.scale.set(1.1, 1, 1.1);
            _cd.updateMatrix();
            chevMats.push(_cd.matrix.clone());
          }
          if (chevMats.length > 0) {
            const chevShape = new THREE.Shape();
            chevShape.moveTo(0, 2.2);
            chevShape.lineTo(2.4, -0.8);
            chevShape.lineTo(1.3, -1.6);
            chevShape.lineTo(0, 0.2);
            chevShape.lineTo(-1.3, -1.6);
            chevShape.lineTo(-2.4, -0.8);
            chevShape.closePath();
            const chevGeo = new THREE.ShapeGeometry(chevShape);
            chevGeo.rotateX(Math.PI * 0.5);
            const chevMat = new THREE.MeshBasicMaterial({
              color: tz.isRallyTrack ? 0xffb703 : 0x00f5ff,
              transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false,
              polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -14
            });
            const imChev = new THREE.InstancedMesh(chevGeo, chevMat, chevMats.length);
            for (let k = 0; k < chevMats.length; k++) imChev.setMatrixAt(k, chevMats[k]);
            imChev.instanceMatrix.needsUpdate = true;
            imChev.frustumCulled = false;
            tGrp.add(imChev);
          }
        }
        const span = halfT + 4.8;
        for (const sz of [-span, span]) {
          // Deep subterranean footing (-4m) so gantry pillars never float on sloped shoulders
          const pil = new THREE.Mesh(new THREE.BoxGeometry(1.4, 15.2, 1.4), matPillar);
          pil.position.set(0, 3.6, sz); sfGrp.add(pil);
          const brace = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 2.0), matSteel);
          brace.position.set(0, -0.5, sz); sfGrp.add(brace);
        }
        const trussTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.6, span * 2 + 2.6), [
          trackBannerMat, trackBannerMat, matRedGP, matDarkGP, matRedGP, matRedGP
        ]);
        trussTop.position.set(0, 10.6, 0); sfGrp.add(trussTop);
        const topCyanBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, span * 2 + 2.0), matCyanL);
        topCyanBar.position.set(0, 12.0, 0); sfGrp.add(topCyanBar);

        tz._startLightMats = [];
        this.gpStartLightMats = tz._startLightMats;
        for (let li = 0; li < 5; li++) {
          const lzPod = -6.4 + li * 3.2;
          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 1.12), matDarkGP);
          pod.position.set(0, 8.2, lzPod); sfGrp.add(pod);
          const podMat = new THREE.MeshBasicMaterial({ color: 0x241012 });
          tz._startLightMats.push(podMat);
          for (const ly of [7.75, 8.55]) {
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), podMat);
            bulb.position.set(-0.48, ly, lzPod); sfGrp.add(bulb);
            const bulbBack = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), podMat);
            bulbBack.position.set(0.48, ly, lzPod); sfGrp.add(bulbBack);
          }
        }
        // High-visibility raised Finish Line, Start Arrows & Starting Grid Boxes (visible from 300m+ away!)
        const matWhtMark = new THREE.MeshBasicMaterial({
          color: 0xf8fafc, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -12
        });
        const matBlkMark = new THREE.MeshBasicMaterial({
          color: 0x0b0e14, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -12
        });
        const matRaceDirArrow = new THREE.MeshBasicMaterial({
          color: 0xffe066, polygonOffset: true, polygonOffsetFactor: -13, polygonOffsetUnits: -13
        });
        const sqCols = Math.max(10, Math.round((halfT * 2) / 2.0));
        const sqZ0 = -halfT + 1.0;
        for (let ci = 0; ci < sqCols; ci++) {
          for (let cj = 0; cj < 2; cj++) {
            const sq = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.95), (ci + cj) % 2 === 0 ? matWhtMark : matBlkMark);
            sq.position.set(-0.7 + cj * 1.4, 0.19, sqZ0 + ci * 2.0);
            sfGrp.add(sq);
          }
        }
        for (const ax of [-6.5, 6.0, 12.5, 19.0]) {
          const wingL = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 0.92), matRaceDirArrow);
          wingL.position.set(ax, 0.20, -1.4);
          wingL.rotation.y = -0.62;
          sfGrp.add(wingL);
          const wingR = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 0.92), matRaceDirArrow);
          wingR.position.set(ax, 0.20, 1.4);
          wingR.rotation.y = 0.62;
          sfGrp.add(wingR);
        }
        for (let gSlot = 0; gSlot < 12; gSlot++) {
          const gxSlot = -12.0 - gSlot * 7.5;
          const gzSlot = (gSlot % 2 === 0) ? -4.5 : 4.5;
          const frontBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 3.2), matWhtMark);
          frontBar.position.set(gxSlot, 0.18, gzSlot); sfGrp.add(frontBar);
          for (const side of [-1.55, 1.55]) {
            const sideBar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.07, 0.34), matWhtMark);
            sideBar.position.set(gxSlot - 1.4, 0.18, gzSlot + side); sfGrp.add(sideBar);
          }
        }
        tGrp.add(sfGrp);

        // 2. MULTI-TIER COVERED SPECTATOR GRANDSTANDS (with 10m subterranean plinths!)
        const addGrandstand = (gxL, gzL, rotY, lenG, tiers = 6, forcedY = null) => {
          const gs = new THREE.Group();
          const gsY = (forcedY !== null) ? forcedY : relYAt(gxL, gzL);
          gs.position.set(gxL, gsY, gzL);
          gs.rotation.y = rotY;
          const gsDepth = tiers * 2.2 + 3.0;
          const gsPlinth = new THREE.Mesh(new THREE.BoxGeometry(lenG + 1.4, 10.0, gsDepth + 1.0), matStand);
          gsPlinth.position.set(0, -4.9, -gsDepth * 0.5 - 0.5);
          gs.add(gsPlinth);
          const backW = new THREE.Mesh(new THREE.BoxGeometry(lenG, tiers * 1.55 + 3.5, 1.2), matStand);
          backW.position.set(0, (tiers * 1.55 + 3.5) * 0.5, -tiers * 2.2 - 1.5);
          gs.add(backW);
          for (let ti = 0; ti < tiers; ti++) {
            const stepY = 0.8 + ti * 1.45;
            const stepZ = -2.0 - ti * 2.2;
            const deck = new THREE.Mesh(new THREE.BoxGeometry(lenG, 1.35, 2.3), matConc);
            deck.position.set(0, stepY, stepZ); gs.add(deck);
            const seatRow = new THREE.Mesh(new THREE.BoxGeometry(lenG - 2.0, 0.55, 0.95), matSeatCols[ti % matSeatCols.length]);
            seatRow.position.set(0, stepY + 0.85, stepZ - 0.35); gs.add(seatRow);
          }
          const roofH = tiers * 1.55 + 5.2;
          const roof = new THREE.Mesh(new THREE.BoxGeometry(lenG + 2.5, 0.55, tiers * 2.4 + 4.0), matWhtGP);
          roof.position.set(0, roofH, -tiers * 1.15 - 1.0);
          roof.rotation.x = 0.08;
          gs.add(roof);
          const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(lenG + 2.6, 0.32, 0.45), matRedGP);
          roofTrim.position.set(0, roofH + 0.4, 0.8); gs.add(roofTrim);
          for (let px = -lenG * 0.45; px <= lenG * 0.46; px += Math.max(16, lenG / 5)) {
            const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, roofH, 0.65), matSteel);
            col.position.set(px, roofH * 0.5, -tiers * 2.2 - 1.0); gs.add(col);
          }
          tGrp.add(gs);
        };
        const gsOut = halfT + 14.0;
        addGrandstand(sfX - sfTx * 75 - sfNx * gsOut, sfZ - sfTz * 75 - sfNz * gsOut, sfRotY, 125, 6, sfDy);
        addGrandstand(sfX + sfTx * 95 - sfNx * gsOut, sfZ + sfTz * 95 - sfNz * gsOut, sfRotY, 115, 6, sfDy);
        if (tz.extraGrandstands) {
          for (const eg of tz.extraGrandstands) {
            addGrandstand(eg.x, eg.z, eg.rotY || 0, eg.len || 90, eg.tiers || 5);
          }
        }

        // 3. SUPER-DETAILED WIDE TARMAC PIT-STOP COMPLEX, PIT WALL & RACE-CONTROL TOWER
        // Wide 24.5m unobstructed drive-through tarmac pit lane & pit boxes between Pit Wall and 10-Bay Team Garages!
        const pitGrp = new THREE.Group();
        const pitIn = halfT + 27.0;
        const pCenterX = sfX + sfTx * 16 + sfNx * pitIn;
        const pCenterZ = sfZ + sfTz * 16 + sfNz * pitIn;
        const pitY = sfDy;
        pitGrp.position.set(pCenterX, pitY, pCenterZ);
        pitGrp.rotation.y = sfRotY;

        // Massive wide tarmac pit apron & rear paddock plaza (240m long x 58m wide)
        const pitApron = new THREE.Mesh(new THREE.BoxGeometry(240, 0.24, 58), matDarkGP);
        pitApron.position.set(-4, 0.04, 5.5); pitGrp.add(pitApron);
        const pitPlinth = new THREE.Mesh(new THREE.BoxGeometry(242, 8.0, 60), matStand);
        pitPlinth.position.set(-4, -4.05, 5.5); pitGrp.add(pitPlinth);

        // Crisp painted tarmac pit-lane markings (raised with polygonOffset so always sharp!)
        const pitLineWht = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, polygonOffset: true, polygonOffsetFactor: -11, polygonOffsetUnits: -11 });
        const pitLineYel = new THREE.MeshBasicMaterial({ color: 0xffd166, polygonOffset: true, polygonOffsetFactor: -11, polygonOffsetUnits: -11 });
        const pitLineRed = new THREE.MeshBasicMaterial({ color: 0xe63946, polygonOffset: true, polygonOffsetFactor: -11, polygonOffsetUnits: -11 });
        // Fast-lane / working-lane divider lines along the wide pit lane
        const fastLaneLine = new THREE.Mesh(new THREE.BoxGeometry(226, 0.06, 0.36), pitLineWht);
        fastLaneLine.position.set(-4, 0.17, -11.5); pitGrp.add(fastLaneLine);
        const workLaneLine = new THREE.Mesh(new THREE.BoxGeometry(226, 0.06, 0.32), pitLineYel);
        workLaneLine.position.set(-4, 0.17, -4.2); pitGrp.add(workLaneLine);
        const pitEntryBar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 20.0), pitLineRed);
        pitEntryBar.position.set(-112, 0.17, -12.0); pitGrp.add(pitEntryBar);
        const pitExitBar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 20.0), pitLineRed);
        pitExitBar.position.set(104, 0.17, -12.0); pitGrp.add(pitExitBar);

        // Pit Wall separating main straight from wide Pit Lane (at z = -22.0 -> 5m off track edge)
        const pitWall = new THREE.Mesh(new THREE.BoxGeometry(196, 1.25, 0.85), matConc);
        pitWall.position.set(-2, 0.62, -22.0); pitGrp.add(pitWall);
        const pitStrip = new THREE.Mesh(new THREE.BoxGeometry(196, 0.20, 0.92), matAmberL);
        pitStrip.position.set(-2, 1.18, -22.0); pitGrp.add(pitStrip);
        // FIA-style safety catch-fence stanchions along Pit Wall
        for (let fx = -96; fx <= 92; fx += 12) {
          const stPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 0.18), matSteel);
          stPost.position.set(fx, 2.4, -22.0); pitGrp.add(stPost);
        }
        const topFenceRail = new THREE.Mesh(new THREE.BoxGeometry(196, 0.12, 0.12), matSteel);
        topFenceRail.position.set(-2, 3.8, -22.0); pitGrp.add(topFenceRail);

        // 6 Covered Team Pit-Wall Command Bunkers with dual glowing telemetry screens
        for (let pi = -3; pi <= 2; pi++) {
          const px = pi * 30 + 12;
          const stand = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.5, 2.2), matSteel);
          stand.position.set(px, 1.85, -20.4); pitGrp.add(stand);
          const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.22, 2.8), matWhtGP);
          canopy.position.set(px, 3.65, -20.4); pitGrp.add(canopy);
          const scr = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.95, 0.2), matCyanL);
          scr.position.set(px, 2.55, -21.55); pitGrp.add(scr);
        }

        // 10-Bay Team Pit Garage Building (196m long!) with VIP Hospitality Glass Terrace & Overhead Fuel/Air Booms
        const pitMain = new THREE.Mesh(new THREE.BoxGeometry(196, 7.6, 17), matStand);
        pitMain.position.set(0, 3.8, 11.5); pitMain.castShadow = true; pitGrp.add(pitMain);
        const pitFascia = new THREE.Mesh(new THREE.BoxGeometry(196.8, 1.35, 17.8), matRedGP);
        pitFascia.position.set(0, 7.8, 11.5); pitGrp.add(pitFascia);
        // Rooftop VIP Glass Hospitality Deck & Safety Railing
        const vipGlass = new THREE.Mesh(new THREE.BoxGeometry(176, 3.4, 12.5), matGlass);
        vipGlass.position.set(0, 10.1, 13.0); pitGrp.add(vipGlass);
        const vipRoof = new THREE.Mesh(new THREE.BoxGeometry(182, 0.55, 16.5), matWhtGP);
        vipRoof.position.set(0, 12.0, 11.5); pitGrp.add(vipRoof);
        const vipRail = new THREE.Mesh(new THREE.BoxGeometry(194, 0.95, 0.16), matSteel);
        vipRail.position.set(0, 8.95, 3.2); pitGrp.add(vipRail);
        // Cantilevered Pit-Box Awning
        const pitAwning = new THREE.Mesh(new THREE.BoxGeometry(196, 0.34, 6.2), matWhtGP);
        pitAwning.position.set(0, 5.1, 0.0); pitGrp.add(pitAwning);

        const pitTireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 10);
        for (let b = 0; b < 10; b++) {
          const bx = -85.5 + b * 19;
          // Recessed garage bay door + glowing cyan overhead work light
          const bayDoor = new THREE.Mesh(new THREE.BoxGeometry(12.4, 4.4, 0.55), matDarkGP);
          bayDoor.position.set(bx, 2.2, 2.95); pitGrp.add(bayDoor);
          const bayLight = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.24, 0.35), matCyanL);
          bayLight.position.set(bx, 4.65, 2.75); pitGrp.add(bayLight);
          // Painted yellow pit-stop box right in front of each bay
          const pbFront = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 4.8), pitLineYel);
          pbFront.position.set(bx + 5.6, 0.17, -7.8); pitGrp.add(pbFront);
          const pbRear = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 4.8), pitLineYel);
          pbRear.position.set(bx - 5.6, 0.17, -7.8); pitGrp.add(pbRear);
          const pbSide = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.06, 0.28), pitLineYel);
          pbSide.position.set(bx, 0.17, -10.2); pitGrp.add(pbSide);
          // Overhead F1-style fuel/air pit gantry boom extending over the pit box
          const boomArm = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 9.5), matSteel);
          boomArm.position.set(bx, 4.6, -2.5); pitGrp.add(boomArm);
          const boomDrop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.4, 0.22), matRedGP);
          boomDrop.position.set(bx, 3.9, -7.0); pitGrp.add(boomDrop);
          // Stacked fresh race tires & red tool cabinet beside each bay
          const toolCab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.25, 0.9), matRedGP);
          toolCab.position.set(bx + 7.4, 0.65, 1.9); pitGrp.add(toolCab);
          for (let ty = 0; ty < 3; ty++) {
            const tMesh = new THREE.Mesh(pitTireGeo, matDarkGP);
            tMesh.position.set(bx - 7.3, 0.22 + ty * 0.35, 1.8); pitGrp.add(tMesh);
          }
        }

        // Iconic Race Control Tower & Podium Balcony at the south end of the Pit Building
        const rcBase = new THREE.Mesh(new THREE.BoxGeometry(17, 17, 14), matConc);
        rcBase.position.set(-108, 8.5, 11.5); rcBase.castShadow = true; pitGrp.add(rcBase);
        const rcDeck = new THREE.Mesh(new THREE.BoxGeometry(21, 4.6, 17), matGlass);
        rcDeck.position.set(-108, 19.0, 10.0); pitGrp.add(rcDeck);
        const rcRoof = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.95, 18.2), matRedGP);
        rcRoof.position.set(-108, 21.8, 10.0); pitGrp.add(rcRoof);
        const rcSign = new THREE.Mesh(new THREE.BoxGeometry(18, 2.6, 0.6), trackBannerMat);
        rcSign.position.set(-108, 23.6, 1.2); pitGrp.add(rcSign);
        const rcMast = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.35, 9.5, 6), matSteel);
        rcMast.position.set(-108, 27.0, 10.0); pitGrp.add(rcMast);

        // Drive-Through Pit Garage Repair/Tune Pad right in the wide pit-box lane (z = -7.8)
        const gpGarPad = new THREE.Mesh(new THREE.BoxGeometry(18, 0.16, 10), this.matGaragePad);
        gpGarPad.position.set(0, 0.18, -7.8); pitGrp.add(gpGarPad);
        const gpGarBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 22, 8), new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0.48 }));
        gpGarBeacon.position.set(0, 11.0, -7.8); pitGrp.add(gpGarBeacon);
        tGrp.add(pitGrp);
        {
          const pLocX = pCenterX - sfNx * 7.8;
          const pLocZ = pCenterZ - sfNz * 7.8;
          if (!this.gpGarages) this.gpGarages = [];
          const garEntry = {
            trackId: tz.id,
            x: tz.cx + pLocX * cw - pLocZ * sw,
            z: tz.cz + pLocX * sw + pLocZ * cw,
            name: `${tz.name || "Racetrack"} Pit Garage`
          };
          this.gpGarages.push(garEntry);
          tz.garageX = garEntry.x;
          tz.garageZ = garEntry.z;
          this.gpGaragePos = garEntry;
        }

        // SOLID COLLIDERS FOR GP BUILDINGS, GRANDSTANDS, PIT WALL & LEADERBOARD
        {
          const addGpBox = (lx, lz, lenX, lenZ, hBox, localRotY, lbl) => {
            const [wx, wz] = toWorld(lx, lz);
            const gY = this.getBaseHeight(wx, wz);
            this._addOrientedBoxCollider(wx, wz, gY - 2.5, gY + hBox, lenX, lenZ, localRotY - (tz.yaw || 0), lbl);
          };

          for (const szP of [-span, span]) {
            addGpBox(sfX + sfNx * szP, sfZ + sfNz * szP, 3.0, 2.2, 12.0, sfRotY, "GP Start Gantry Pillar");
          }
          const gsList = [
            [sfX - sfTx * 75 - sfNx * gsOut, sfZ - sfTz * 75 - sfNz * gsOut, sfRotY, 125, 6],
            [sfX + sfTx * 95 - sfNx * gsOut, sfZ + sfTz * 95 - sfNz * gsOut, sfRotY, 115, 6]
          ];
          if (tz.extraGrandstands) {
            for (const eg of tz.extraGrandstands) gsList.push([eg.x, eg.z, eg.rotY || 0, eg.len || 90, eg.tiers || 5]);
          }
          for (const [gxL, gzL, rY, lenG, tiers] of gsList) {
            const cR = Math.cos(rY), sR = Math.sin(rY);
            const depthG = tiers * 2.2 + 3.2;
            const offZ = -(depthG * 0.5 + 1.0);
            addGpBox(gxL + offZ * sR, gzL + offZ * cR, lenG, depthG, tiers * 1.6 + 6.0, rY, "GP Grandstand");
          }
          const cP = Math.cos(sfRotY), sP = Math.sin(sfRotY);
          const pitWorldOff = (plx, plz) => [pCenterX + plx * cP + plz * sP, pCenterZ - plx * sP + plz * cP];
          const [pwX, pwZ] = pitWorldOff(-2, -22.0);
          addGpBox(pwX, pwZ, 196, 1.3, 3.8, sfRotY, "GP Pit Wall");
          const [pmX, pmZ] = pitWorldOff(0, 11.5);
          addGpBox(pmX, pmZ, 196, 17.5, 12.5, sfRotY, "GP Pit Garage");
          const [rcX, rcZ] = pitWorldOff(-108, 11.5);
          addGpBox(rcX, rcZ, 18, 15, 25.0, sfRotY, "GP Race-Control Tower");

          const lbX = sfX + sfTx * 12 - sfNx * (gsOut + 2.5);
          const lbZ = sfZ + sfTz * 12 - sfNz * (gsOut + 2.5);
          const lbGrp = new THREE.Group();
          lbGrp.position.set(lbX, sfDy, lbZ);
          lbGrp.rotation.y = sfRotY;
          for (const px of [-7.8, 7.8]) {
            // Deep subterranean footing (-4.5m) so leaderboard tower pillars never float!
            const lPil = new THREE.Mesh(new THREE.BoxGeometry(0.95, 18.0, 0.95), matSteel);
            lPil.position.set(px, 4.5, 0); lbGrp.add(lPil);
          }
          const lbFrame = new THREE.Mesh(new THREE.BoxGeometry(19.2, 10.4, 0.95), matDarkGP);
          lbFrame.position.set(0, 10.8, 0); lbGrp.add(lbFrame);
          const lbHeaderTrim = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.45, 1.15), matRedGP);
          lbHeaderTrim.position.set(0, 16.1, 0); lbGrp.add(lbHeaderTrim);

          const lbCanvas = document.createElement("canvas");
          lbCanvas.width = 1024; lbCanvas.height = 512;
          const lbTex = new THREE.CanvasTexture(lbCanvas);
          const lbFaceMat = new THREE.MeshBasicMaterial({ map: lbTex });
          const lbFront = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 9.4), lbFaceMat);
          lbFront.position.set(0, 10.8, 0.50); lbGrp.add(lbFront);
          const lbBack = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 9.4), lbFaceMat);
          lbBack.position.set(0, 10.8, -0.50); lbBack.rotation.y = Math.PI; lbGrp.add(lbBack);
          tGrp.add(lbGrp);
          addGpBox(lbX, lbZ, 18.0, 1.6, 16.0, sfRotY, "GP Leaderboard Tower");
          tz._leaderboard = { canvas: lbCanvas, tex: lbTex, lastKey: "", title: shortTrackTitle };
          this.gpLeaderboard = tz._leaderboard;
          this.updateGpLeaderboard([], "READY — STAGE ON GRID", tz);
        }

        // Sequential Anti-Cheat Checkpoints around each Circuit Spline (16 on Silverstone GP, 12 on others!)
        if (gp && gp.samples && gp.samples.length >= 24) {
          const S = gp.samples;
          const N = S.length;
          tz.checkpoints = [];
          tz._checkpointMats = [];
          this.gpCheckpointMats = tz._checkpointMats;
          const cpCount = tz.checkpointCount || (tz.isNordschleife ? 28 : (tz.isAirfieldComplex ? 16 : 12));
          for (let ci = 0; ci < cpCount; ci++) {
            const sIdx = Math.floor(((ci + 1) / (cpCount + 1)) * N) % N;
            const pCur = S[sIdx], pNext = S[(sIdx + 1) % N];
            const cpDy = pCur[2] || 0;
            const dtx = pNext[0] - pCur[0], dtz = pNext[1] - pCur[1];
            const tL = Math.hypot(dtx, dtz) || 1;
            const txL = dtx / tL, tzL = dtz / tL;
            const rotY = Math.atan2(-tzL, txL);
            const wx = tz.cx + pCur[0] * cw - pCur[1] * sw;
            const wz = tz.cz + pCur[0] * sw + pCur[1] * cw;
            const wDirX = txL * cw - tzL * sw;
            const wDirZ = txL * sw + tzL * cw;
            tz.checkpoints.push({ idx: ci, x: wx, z: wz, dirX: wDirX, dirZ: wDirZ });

            const cpGrp = new THREE.Group();
            cpGrp.position.set(pCur[0], cpDy, pCur[1]);
            cpGrp.rotation.y = rotY;
            const cpSpan = halfT + 4.4;
            const cpMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
            this.gpCheckpointMats.push(cpMat);
            for (const szC of [-cpSpan, cpSpan]) {
              const post = new THREE.Mesh(new THREE.BoxGeometry(0.65, 10.2, 0.65), matSteel);
              post.position.set(0, 1.1, szC); cpGrp.add(post);
              const lightBar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.4, 0.78), cpMat);
              lightBar.position.set(0, 5.8, szC); cpGrp.add(lightBar);
              const wxP = tz.cx + (pCur[0] - tzL * szC) * cw - (pCur[1] + txL * szC) * sw;
              const wzP = tz.cz + (pCur[0] - tzL * szC) * sw + (pCur[1] + txL * szC) * cw;
              this.buildingColliders.push({
                minX: wxP - 0.6, maxX: wxP + 0.6,
                minZ: wzP - 0.6, maxZ: wzP + 0.6,
                yMin: baseH + cpDy - 2, yMax: baseH + cpDy + 7,
                label: "GP Checkpoint Pylon"
              });
            }
            const overhead = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, cpSpan * 2 + 0.6), cpMat);
            overhead.position.set(0, 6.6, 0); cpGrp.add(overhead);
            tGrp.add(cpGrp);
          }
        }

        // Track-relative start/paddock exclusion helper so trees & banners NEVER clip grandstands/pits on ANY track!
        const inStartComplexZone = (px, pz) => {
          const rdx = px - sfX, rdz = pz - sfZ;
          const sAlong = rdx * sfTx + rdz * sfTz;
          const sAcross = rdx * sfNx + rdz * sfNz;
          return (sAlong > -165 && sAlong < 195 && sAcross > -(halfT + 46) && sAcross < (halfT + 60));
        };

        // 4. INSTANCED CORNER TIRE BARRIERS + BIOME-MATCHED TRACKSIDE TREES + SPONSOR BANNERS
        if (gp && gp.samples && gp.samples.length > 10) {
          const S = gp.samples;
          const N = S.length;
          const redTireMats = [], whtTireMats = [];
          const treeTrunkMats = [], treeCanopyMats = [];
          const _td = new THREE.Object3D();

          for (let i = 0; i < N; i++) {
            const pPrev = S[(i - 1 + N) % N], pCur = S[i], pNext = S[(i + 1) % N];
            const v1x = pCur[0] - pPrev[0], v1z = pCur[1] - pPrev[1];
            const v2x = pNext[0] - pCur[0], v2z = pNext[1] - pCur[1];
            const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
            const u1x = v1x / l1, u1z = v1z / l1;
            const u2x = v2x / l2, u2z = v2z / l2;
            const cross = u1x * u2z - u1z * u2x;
            const tx = (u1x + u2x) * 0.5, tzV = (u1z + u2z) * 0.5;
            const tl = Math.hypot(tx, tzV) || 1;
            const utx = tx / tl, utz = tzV / tl;
            const nx = -utz, nz = utx;

            const isNearAuxCurve = (px, pz, clearance = 14.0) => {
              if (!gp || !gp.auxCurves) return false;
              for (let ai = 0; ai < gp.auxCurves.length; ai++) {
                const ac = gp.auxCurves[ai];
                const lim = ac.width * 0.5 + clearance;
                for (let si = 0; si < ac.segs.length; si++) {
                  const sg = ac.segs[si];
                  if (px < sg.minX - clearance || px > sg.maxX + clearance || pz < sg.minZ - clearance || pz > sg.maxZ + clearance) continue;
                  const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
                  const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - sg.x0) * vx + (pz - sg.z0) * vz) / l2)) : 0;
                  if (Math.hypot(px - (sg.x0 + vx * t), pz - (sg.z0 + vz * t)) < lim) return true;
                }
              }
              return false;
            };

            if (Math.abs(cross) > (tz.isAirfieldComplex ? 0.065 : 0.045)) {
              const outSign = cross > 0 ? -1 : 1;
              const off = halfT + (tz.isAirfieldComplex ? 14.0 : 5.6);
              const testBx = pCur[0] + nx * outSign * off;
              const testBz = pCur[1] + nz * outSign * off;
              if (!isNearAuxCurve(testBx, testBz, 10.0)) {
                for (let sub = -1; sub <= 1; sub++) {
                  const bx = testBx + utx * sub * 2.1;
                  const bz = testBz + utz * sub * 2.1;
                  const bRelY = relYAt(bx, bz);
                  _td.position.set(bx, bRelY + 0.72, bz);
                  _td.rotation.set(0, 0, 0);
                  _td.scale.set(1, 1, 1);
                  _td.updateMatrix();
                  if (((i * 3 + sub) & 1) === 0) redTireMats.push(_td.matrix.clone());
                  else whtTireMats.push(_td.matrix.clone());
                  if (sub === 0) {
                    const [wtbX, wtbZ] = toWorld(bx, bz);
                    this.buildingColliders.push({
                      minX: wtbX - 1.5, maxX: wtbX + 1.5,
                      minZ: wtbZ - 1.5, maxZ: wtbZ + 1.5,
                      yMin: baseH + bRelY - 1.5, yMax: baseH + bRelY + 2.4,
                      label: "GP Tire Barrier"
                    });
                  }
                }
              }
            }

            // Trackside trees strictly outside track + kerbs + runoff + start complex!
            // Skip interior trees on open WWII airfield complexes (like Silverstone) so sightlines stay wide open!
            if (i % 5 === 0 && !tz.isAirfieldComplex) {
              for (const side of [-1, 1]) {
                const trOff = halfT + (tz.isRallyTrack ? 18 : 28) + (i % 4) * 5;
                const trx = pCur[0] + nx * side * trOff;
                const trz = pCur[1] + nz * side * trOff;
                if (inStartComplexZone(trx, trz)) continue;
                const [wTrX, wTrZ] = toWorld(trx, trz);
                if (this.getDistanceToAnyCircuit(wTrX, wTrZ) < 12.0) continue;
                const relTrY = this.getBaseHeight(wTrX, wTrZ) - baseH;
                const sc = (tz.isRallyTrack ? 1.25 : 0.95) + ((i * 7) % 5) * 0.14;
                _td.position.set(trx, relTrY + 2.0 * sc, trz);
                _td.rotation.set(0, i * 0.8, 0);
                _td.scale.set(1.1 * sc, (tz.isRallyTrack ? 2.1 : 1.45) * sc, 1.1 * sc);
                _td.updateMatrix();
                treeTrunkMats.push(_td.matrix.clone());
                _td.position.set(trx, relTrY + (tz.isRallyTrack ? 6.2 : 4.3) * sc, trz);
                _td.scale.set(sc * (tz.isRallyTrack ? 1.2 : 1.0), sc * (tz.isRallyTrack ? 1.4 : 1.0), sc * (tz.isRallyTrack ? 1.2 : 1.0));
                _td.updateMatrix();
                treeCanopyMats.push(_td.matrix.clone());
              }
            }

            // Grounded sponsor boards with steel support legs extending -1.5m into terrain
            if (i % 24 === 6) {
              const sOff = halfT + (tz.isAirfieldComplex ? 14.5 : 8.5);
              const sx = pCur[0] + nx * sOff, sz = pCur[1] + nz * sOff;
              if (!inStartComplexZone(sx, sz) && !isNearAuxCurve(sx, sz, 10.0)) {
                const sbGrp = new THREE.Group();
                sbGrp.position.set(sx, relYAt(sx, sz), sz);
                sbGrp.rotation.y = Math.atan2(utx, utz) + Math.PI * 0.5;
                const sb = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.4, 0.45), sponsorMats[(i / 24 | 0) % sponsorMats.length]);
                sb.position.y = 1.45;
                sbGrp.add(sb);
                for (const legX of [-4.2, 4.2]) {
                  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 0.26), matSteel);
                  leg.position.set(legX, 0.2, 0);
                  sbGrp.add(leg);
                }
                tGrp.add(sbGrp);
              }
            }
          }

          // Nicely planted lush British European woodland groves around the outer perimeter of Silverstone airfield!
          if (tz.isAirfieldComplex) {
            const engTrunkMats = [], engCrownMats = [];
            let pSeed = 918273;
            const pRnd = () => { pSeed = (Math.imul(pSeed, 1664525) + 1013904223) >>> 0; return pSeed / 4294967296; };
            // 1. Dense perimeter woodland ring (ellR 1.02..1.20, like the green woods framing Silverstone!)
            for (let k = 0; k < 260; k++) {
              const ang = (k / 260) * Math.PI * 2 + (pRnd() - 0.5) * 0.04;
              const radMul = 1.02 + pRnd() * 0.19;
              const tx = Math.cos(ang) * tz.rx * radMul;
              const tzP = Math.sin(ang) * tz.rz * radMul;
              if (inStartComplexZone(tx, tzP)) continue;
              const [wTx, wTz] = toWorld(tx, tzP);
              if (this.getDistanceToAnyCircuit(wTx, wTz) < 42.0) continue;
              const relY = this.getBaseHeight(wTx, wTz) - baseH;
              const sc = 1.05 + pRnd() * 0.85;
              _td.position.set(tx, relY + 2.6 * sc, tzP);
              _td.rotation.set(0, pRnd() * Math.PI * 2, 0);
              _td.scale.set(0.85 * sc, 2.2 * sc, 0.85 * sc);
              _td.updateMatrix();
              engTrunkMats.push(_td.matrix.clone());
              _td.position.set(tx, relY + 6.4 * sc, tzP);
              _td.scale.set(1.35 * sc, 1.15 * sc, 1.35 * sc);
              _td.updateMatrix();
              engCrownMats.push(_td.matrix.clone());
            }
            // 2. Neat landscaped treeline along outer straights (strictly >= 48m from all tracks/auxTracks/pits!)
            for (let i = 0; i < N; i += 8) {
              const pPrev = S[(i - 1 + N) % N], pCur = S[i], pNext = S[(i + 1) % N];
              const dtx = pNext[0] - pPrev[0], dtz = pNext[1] - pPrev[1];
              const tl = Math.hypot(dtx, dtz) || 1;
              const nx = -dtz / tl, nz = dtx / tl;
              for (const side of [-1, 1]) {
                const off = halfT + 56 + pRnd() * 26;
                const tx = pCur[0] + nx * side * off;
                const tzP = pCur[1] + nz * side * off;
                if (inStartComplexZone(tx, tzP)) continue;
                const [wTx, wTz] = toWorld(tx, tzP);
                if (this.getDistanceToAnyCircuit(wTx, wTz) < 48.0) continue;
                const relY = this.getBaseHeight(wTx, wTz) - baseH;
                const sc = 0.9 + pRnd() * 0.6;
                _td.position.set(tx, relY + 2.3 * sc, tzP);
                _td.rotation.set(0, pRnd() * Math.PI * 2, 0);
                _td.scale.set(0.75 * sc, 1.9 * sc, 0.75 * sc);
                _td.updateMatrix();
                engTrunkMats.push(_td.matrix.clone());
                _td.position.set(tx, relY + 5.6 * sc, tzP);
                _td.scale.set(1.25 * sc, 1.05 * sc, 1.25 * sc);
                _td.updateMatrix();
                engCrownMats.push(_td.matrix.clone());
              }
            }
            if (engTrunkMats.length > 0) {
              const engBarkMat = new THREE.MeshLambertMaterial({ color: 0x4a3728 });
              const engLeafMat = new THREE.MeshLambertMaterial({ color: 0x2a6e28 });
              const crownGeo = this.geoBroadCrown || new THREE.DodecahedronGeometry(3.2, 1);
              const trunkGeo = this.geoPalmSeg || new THREE.CylinderGeometry(0.32, 0.48, 2.5, 6);
              const imET = new THREE.InstancedMesh(trunkGeo, engBarkMat, engTrunkMats.length);
              for (let k = 0; k < engTrunkMats.length; k++) imET.setMatrixAt(k, engTrunkMats[k]);
              imET.instanceMatrix.needsUpdate = true; imET.frustumCulled = false;
              tGrp.add(imET);
              const imEC = new THREE.InstancedMesh(crownGeo, engLeafMat, engCrownMats.length);
              for (let k = 0; k < engCrownMats.length; k++) imEC.setMatrixAt(k, engCrownMats[k]);
              imEC.instanceMatrix.needsUpdate = true; imEC.frustumCulled = false;
              tGrp.add(imEC);
            }
          }

          const geoTire = new THREE.CylinderGeometry(0.95, 0.95, 1.42, 10);
          if (redTireMats.length > 0) {
            const imR = new THREE.InstancedMesh(geoTire, matRedGP, redTireMats.length);
            for (let k = 0; k < redTireMats.length; k++) imR.setMatrixAt(k, redTireMats[k]);
            imR.instanceMatrix.needsUpdate = true;
            imR.frustumCulled = false;
            tGrp.add(imR);
          }
          if (whtTireMats.length > 0) {
            const imW = new THREE.InstancedMesh(geoTire, matWhtGP, whtTireMats.length);
            for (let k = 0; k < whtTireMats.length; k++) imW.setMatrixAt(k, whtTireMats[k]);
            imW.instanceMatrix.needsUpdate = true;
            imW.frustumCulled = false;
            tGrp.add(imW);
          }
          if (treeTrunkMats.length > 0) {
            const barkMat = tz.isRallyTrack ? this.matBanyanBark : this.matAcaciaBark;
            const leafGeo = tz.isRallyTrack ? this.geoBanyanTop : this.geoAcaciaCanopy;
            const leafMat = tz.isRallyTrack ? this.matBanyanLeaf : this.matAcaciaLeaf;
            const imT = new THREE.InstancedMesh(this.geoPalmSeg, barkMat, treeTrunkMats.length);
            for (let k = 0; k < treeTrunkMats.length; k++) imT.setMatrixAt(k, treeTrunkMats[k]);
            imT.instanceMatrix.needsUpdate = true;
            imT.frustumCulled = false;
            tGrp.add(imT);
            const imC = new THREE.InstancedMesh(leafGeo, leafMat, treeCanopyMats.length);
            for (let k = 0; k < treeCanopyMats.length; k++) imC.setMatrixAt(k, treeCanopyMats[k]);
            imC.instanceMatrix.needsUpdate = true;
            imC.frustumCulled = false;
            tGrp.add(imC);
          }
        }

        // 5. 150m / 100m / 50m BRAKING MARKER BOARDS AT HEAVY-BRAKING ZONES (strictly off-track!)
        const addBrakingSet = (endX, endZ, dirX, dirZ, sideSign) => {
          const dLen = Math.hypot(dirX, dirZ) || 1;
          const udx = dirX / dLen, udz = dirZ / dLen;
          const nx = -udz * sideSign, nz = udx * sideSign;
          const rotY = Math.atan2(-udx, -udz);
          for (const distM of [150, 100, 50]) {
            const bx = endX - udx * distM + nx * (halfT + 5.8);
            const bz = endZ - udz * distM + nz * (halfT + 5.8);
            const [wBx, wBz] = toWorld(bx, bz);
            if (this.getDistanceToAnyCircuit(wBx, wBz) < 3.5) continue;
            const bg = new THREE.Group();
            bg.position.set(bx, relYAt(bx, bz), bz);
            bg.rotation.y = rotY;
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 3.2, 6), matSteel);
            post.position.y = 0.6; bg.add(post);
            const brd = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 0.16), brakeMats[distM]);
            brd.position.y = 2.05; bg.add(brd);
            tGrp.add(bg);
          }
        };
        if (tz.brakingZones) {
          for (const bz of tz.brakingZones) {
            addBrakingSet(bz.endX, bz.endZ, bz.dirX, bz.dirZ, bz.side || -1);
          }
        }

        // 6. STADIUM FLOODLIGHT TOWERS (Declarative per track, or 6 start/pit towers relative to startFrame)
        const floodPos = tz.floodlights || [
          [sfX - sfTx * 110 - sfNx * (halfT + 34), sfZ - sfTz * 110 - sfNz * (halfT + 34)],
          [sfX + sfTx * 20  - sfNx * (halfT + 34), sfZ + sfTz * 20  - sfNz * (halfT + 34)],
          [sfX + sfTx * 145 - sfNx * (halfT + 34), sfZ + sfTz * 145 - sfNz * (halfT + 34)],
          [sfX - sfTx * 65  + sfNx * (halfT + 44), sfZ - sfTz * 65  + sfNz * (halfT + 44)],
          [sfX + sfTx * 45  + sfNx * (halfT + 44), sfZ + sfTz * 45  + sfNz * (halfT + 44)],
          [sfX + sfTx * 125 + sfNx * (halfT + 44), sfZ + sfTz * 125 + sfNz * (halfT + 44)]
        ];
        const geoFloodMast = new THREE.CylinderGeometry(0.32, 0.72, 29, 8);
        const geoFloodHead = new THREE.BoxGeometry(7.2, 2.2, 1.1);
        const geoFloodCone = new THREE.ConeGeometry(16, 28, 10, 1, true);
        for (const [fx, fz] of floodPos) {
          const [wFlX, wFlZ] = toWorld(fx, fz);
          if (this.getDistanceToAnyCircuit(wFlX, wFlZ) < 16.0) continue;
          const relFlY = this.getBaseHeight(wFlX, wFlZ) - baseH;
          const fg = new THREE.Group();
          fg.position.set(fx, relFlY, fz);
          fg.rotation.y = Math.atan2(sfX - fx, sfZ - fz);
          const mast = new THREE.Mesh(geoFloodMast, matSteel);
          mast.position.y = 11.5; fg.add(mast);
          const head = new THREE.Mesh(geoFloodHead, floodLampMat);
          head.position.set(0, 26.2, 0.8);
          head.rotation.x = 0.42;
          fg.add(head);
          const glowCone = new THREE.Mesh(geoFloodCone, floodConeMat);
          glowCone.position.set(0, 14.5, 6.2);
          glowCone.rotation.x = -0.36;
          glowCone.visible = false;
          fg.add(glowCone);
          tGrp.add(fg);
          this.gpFloodlights.push({ lampMat: floodLampMat, glowCone });
        }

        this.rootGroup.add(tGrp);
      }
    }

    if (KK.BAD_ROAD_ZONES) {
      for (const bz of KK.BAD_ROAD_ZONES) {
        const g = new THREE.Group();
        const by = this.getTerrainInfo(bz.x, bz.z, false).height;
        g.position.set(bz.x, by, bz.z);
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const r = 35 + (i % 5) * 95;
          const sx = Math.cos(ang) * r, sz = Math.sin(ang) * r;
          const sy = this.getTerrainInfo(bz.x + sx, bz.z + sz, false).height - by;
          const slab = new THREE.Mesh(this.geoBrokenSlab, this.matBrokenSlab);
          slab.position.set(sx, sy + 0.08, sz);
          slab.rotation.set((i % 3 - 1) * 0.22, ang, ((i + 1) % 3 - 1) * 0.18);
          g.add(slab);
        }
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 24, 6), matWarn);
        bcn.position.set(0, 12, 0); g.add(bcn);
        this.rootGroup.add(g);
      }
    }
  }
});
