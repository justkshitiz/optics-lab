const State = {
  type: 'concave_mirror',
  objectType: 'candle',
  f: 120,             // Focal length magnitude (px, 10px = 1cm)
  u: -240,            // Object distance from Pole (px, always negative)
  ho: 60,             // Object height (px)
  aperture: 140,      // Semi-aperture height (px)
  showSphereGuide: false,

  // Camera Interpolation
  zoom: 1.0,
  targetZoom: 1.0,
  panX: 0,
  panY: 0,

  ox: 0,
  oy: 0,
  dragTarget: null
};

function solveOptics() {
  const isLens = State.type.includes('lens');
  const isConcave = State.type.startsWith('concave');
  
  // Cartesian Sign Convention (Pole/Optical Center = 0)
  // Mirrors: Concave f < 0 | Convex f > 0
  // Lenses: Concave f < 0  | Convex f > 0
  const f_signed = isConcave ? -Math.abs(State.f) : Math.abs(State.f);
  const u_signed = -Math.abs(State.u);
  const ho_signed = State.ho;

  let v_signed, m;

  if (isLens) {
    // Lens formula: 1/v - 1/u = 1/f  =>  1/v = 1/f + 1/u
    let inv_v = (1.0 / f_signed) + (1.0 / u_signed);
    if (Math.abs(inv_v) < 1e-7) {
      v_signed = Infinity;
      m = Infinity;
    } else {
      v_signed = 1.0 / inv_v;
      m = v_signed / u_signed;
    }
  } else {
    // Mirror formula: 1/v + 1/u = 1/f  =>  1/v = 1/f - 1/u
    let inv_v = (1.0 / f_signed) - (1.0 / u_signed);
    if (Math.abs(inv_v) < 1e-7) {
      v_signed = Infinity;
      m = Infinity;
    } else {
      v_signed = 1.0 / inv_v;
      m = -(v_signed / u_signed);
    }
  }

  let hi = isFinite(m) ? ho_signed * m : Infinity;
  let isReal = isLens ? (v_signed > 0) : (v_signed < 0);

  return { f_signed, u_signed, ho_signed, v_signed, m, hi, isLens, isReal };
}

function updateTelemetry(results) {
  try {
    const { f_signed, u_signed, ho_signed, v_signed, m, hi, isLens, isReal } = results;
    const scale = 10.0; // 10px = 1cm

    const u_cm = (u_signed / scale).toFixed(1);
    const f_cm = (f_signed / scale).toFixed(1);
    const v_cm = isFinite(v_signed) ? (v_signed / scale).toFixed(1) : "±∞";
    const m_str = isFinite(m) ? m.toFixed(2) : "±∞";

    const elMini = document.getElementById('miniReadout');
    const elU = document.getElementById('teleU');
    const elF = document.getElementById('teleF');
    const elV = document.getElementById('teleV');
    const elM = document.getElementById('teleM');
    const elNat = document.getElementById('teleNature');
    const elHeader = document.getElementById('mathEquationHeader');
    const elTrace = document.getElementById('derivationTrace');
    const elZone = document.getElementById('zoneIndicator');

    if (elMini) elMini.textContent = `u: ${u_cm}cm | f: ${f_cm}cm | v: ${v_cm}cm | m: ${m_str}`;
    if (elU) elU.textContent = `${u_cm} cm`;
    if (elF) elF.textContent = `${f_cm} cm`;
    if (elV) elV.textContent = isFinite(v_signed) ? `${v_cm} cm` : "±∞";
    if (elM) elM.textContent = m_str;

    let natureStr = "";
    if (!isFinite(v_signed)) {
      natureStr = "At Infinity (Parallel Beam)";
    } else {
      let size = Math.abs(m) > 1.02 ? "Magnified" : (Math.abs(m) < 0.98 ? "Diminished" : "Same Size");
      let orientation = m < 0 ? "Inverted" : "Erect";
      let stateType = isReal ? "Real" : "Virtual";
      natureStr = `${stateType}, ${orientation}, ${size}`;
    }
    if (elNat) elNat.textContent = natureStr;

    if (elHeader) elHeader.textContent = isLens ? "1/v - 1/u = 1/f" : "1/v + 1/u = 1/f";

    if (elTrace) {
      if (isFinite(v_signed)) {
        let inv_val = isLens ? ((1 / (f_signed / scale)) + (1 / (u_signed / scale))).toFixed(4)
                             : ((1 / (f_signed / scale)) - (1 / (u_signed / scale))).toFixed(4);
        if (isLens) {
          elTrace.innerHTML = `
            1/v = 1/f + 1/u = 1/(${f_cm}) + 1/(${u_cm}) = ${inv_val} &rArr; <b>v = ${v_cm} cm</b><br>
            m = v / u = (${v_cm}) / (${u_cm}) &rArr; <b>m = ${m_str}</b>
          `;
        } else {
          elTrace.innerHTML = `
            1/v = 1/f - 1/u = 1/(${f_cm}) - 1/(${u_cm}) = ${inv_val} &rArr; <b>v = ${v_cm} cm</b><br>
            m = -v / u = -(${v_cm}) / (${u_cm}) &rArr; <b>m = ${m_str}</b>
          `;
        }
      } else {
        elTrace.innerHTML = `<b>Object at Focus (u = f)</b> &rArr; Reflected/refracted rays emerge strictly parallel (v = &plusmn;&infin;).`;
      }
    }

    const u_abs = Math.abs(u_signed);
    const f_abs = Math.abs(f_signed);
    const isMirror = State.type.includes('mirror');
    const c_lbl = isMirror ? "C" : "2F₁";
    const f_lbl = isMirror ? "F" : "F₁";
    const p_lbl = isMirror ? "P" : "O";

    let zoneText = "";
    if (u_abs >= 480) zoneText = `ZONE: AT INFINITY (u = ∞)`;
    else if (u_abs > 2 * f_abs + 15) zoneText = `ZONE: BEYOND ${c_lbl} (u > 2f)`;
    else if (Math.abs(u_abs - 2 * f_abs) <= 15) zoneText = `ZONE: AT ${c_lbl} (u = 2f)`;
    else if (u_abs > f_abs + 10) zoneText = `ZONE: BETWEEN ${c_lbl} & ${f_lbl}`;
    else if (Math.abs(u_abs - f_abs) <= 10) zoneText = `ZONE: AT FOCUS (${f_lbl})`;
    else zoneText = `ZONE: INSIDE FOCUS (${f_lbl} - ${p_lbl})`;

    if (elZone) elZone.textContent = zoneText;
  } catch (err) {
    console.error("Telemetry update error:", err);
  }
}

