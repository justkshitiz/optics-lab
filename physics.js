const State = {
  type: 'concave_mirror',
  objectType: 'candle',
  f: 120,             // Focal length in px (10px = 1cm)
  u: -240,            // Object distance (px)
  ho: 60,             // Object height (px)
  aperture: 140,      // Semi-aperture height (px, dynamically expandable)
  showSphereGuide: false,

  // Smooth Camera Interpolation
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
  
  const f_signed = isConcave ? -Math.abs(State.f) : Math.abs(State.f);
  const u_signed = -Math.abs(State.u);
  const ho_signed = State.ho;

  let v_signed, m;

  if (isLens) {
    let inv_v = (1.0 / f_signed) + (1.0 / u_signed);
    if (Math.abs(inv_v) < 1e-6) {
      v_signed = Infinity;
      m = Infinity;
    } else {
      v_signed = 1.0 / inv_v;
      m = v_signed / u_signed;
    }
  } else {
    let inv_v = (1.0 / f_signed) - (1.0 / u_signed);
    if (Math.abs(inv_v) < 1e-6) {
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
  const { f_signed, u_signed, ho_signed, v_signed, m, hi, isLens, isReal } = results;
  const scale = 10.0; // 10 px = 1 cm

  const u_cm = (u_signed / scale).toFixed(1);
  const f_cm = (f_signed / scale).toFixed(1);
  const v_cm = isFinite(v_signed) ? (v_signed / scale).toFixed(1) : "±∞";
  const m_str = isFinite(m) ? m.toFixed(2) : "±∞";

  document.getElementById('miniReadout').textContent = 
    `u: ${u_cm}cm | f: ${f_cm}cm | v: ${v_cm}cm | m: ${m_str}`;

  document.getElementById('teleU').textContent = `${u_cm} cm`;
  document.getElementById('teleF').textContent = `${f_cm} cm`;
  document.getElementById('teleV').textContent = isFinite(v_signed) ? `${v_cm} cm` : "±∞";
  document.getElementById('teleM').textContent = m_str;

  let natureStr = "";
  if (!isFinite(v_signed)) {
    natureStr = "At Infinity (Parallel)";
  } else {
    let size = Math.abs(m) > 1.02 ? "Magnified" : (Math.abs(m) < 0.98 ? "Diminished" : "Same Size");
    let orientation = m < 0 ? "Inverted" : "Erect";
    let stateType = isReal ? "Real" : "Virtual";
    natureStr = `${stateType}, ${orientation}, ${size}`;
  }
  document.getElementById('teleNature').textContent = natureStr;

  document.getElementById('mathEquationHeader').textContent = isLens ? "1/v - 1/u = 1/f" : "1/v + 1/u = 1/f";
  const traceBox = document.getElementById('derivationTrace');
  if (isFinite(v_signed)) {
    if (isLens) {
      traceBox.innerHTML = `
        1/v = 1/f + 1/u = 1/(${f_cm}) + 1/(${u_cm}) &rArr; <b>v = ${v_cm} cm</b><br>
        m = v / u = (${v_cm}) / (${u_cm}) &rArr; <b>m = ${m_str}</b>
      `;
    } else {
      traceBox.innerHTML = `
        1/v = 1/f - 1/u = 1/(${f_cm}) - 1/(${u_cm}) &rArr; <b>v = ${v_cm} cm</b><br>
        m = -v / u = -(${v_cm}) / (${u_cm}) &rArr; <b>m = ${m_str}</b>
      `;
    }
  } else {
    traceBox.innerHTML = `<b>Object at Focus (u = f)</b> &rArr; Reflected/refracted rays are parallel (v = &plusmn;&infin;).`;
  }

  const u_abs = Math.abs(u_signed);
  const f_abs = Math.abs(f_signed);
  const isMirror = State.type.includes('mirror');
  const c_lbl = isMirror ? "C" : "2F₁";
  const f_lbl = isMirror ? "F" : "F₁";
  const p_lbl = isMirror ? "P" : "O";

  let zoneText = "";
  if (u_abs > 2 * f_abs + 20) zoneText = `ZONE: BEYOND ${c_lbl}`;
  else if (Math.abs(u_abs - 2 * f_abs) <= 20) zoneText = `ZONE: AT ${c_lbl}`;
  else if (u_abs > f_abs + 10) zoneText = `ZONE: BETWEEN ${c_lbl} & ${f_lbl}`;
  else if (Math.abs(u_abs - f_abs) <= 10) zoneText = `ZONE: AT FOCUS (${f_lbl})`;
  else zoneText = `ZONE: INSIDE FOCUS (${f_lbl} - ${p_lbl})`;

  document.getElementById('zoneIndicator').textContent = zoneText;
}

