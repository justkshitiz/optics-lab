const canvas = document.getElementById('bench');
const ctx = canvas.getContext('2d');
const viewport = document.querySelector('.viewport-frame');

let pulseOffset = 0;
let flameFlicker = 0;
const letterFCanvas = ImageEngine.createLetterFBitmap();

// Viewport-only Ray Colors (High-contrast optical palette)
const OpticalColors = {
  ray1: '#38bdf8',       // Cyan: Parallel -> Focus
  ray2: '#f59e0b',       // Amber: Through Focus -> Parallel
  ray3: '#10b981',       // Emerald: Through Center/Pole
  rayVirt: '#f43f5e',    // Rose: Virtual back-projections
  flameCore: '#ffffff',
  flameMid: '#fbbf24',
  flameOuter: '#f97316',
  flameHalo: 'rgba(245, 158, 11, 0.18)'
};

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = viewport.clientWidth;
  const height = viewport.clientHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);

  State.ox = width * 0.54;
  State.oy = height * 0.50;
}

window.addEventListener('resize', resizeCanvas);

function getCSS(prop) {
  return getComputedStyle(document.documentElement).getPropertyValue(prop).trim();
}

function drawDottedRay(x1, y1, x2, y2, color, offset, dashPattern = [6, 8]) {
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = color;
  ctx.setLineDash(dashPattern);
  ctx.lineDashOffset = -offset;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function castRayToBounds(startX, startY, slope, targetDirectionX, bounds) {
  let targetX = targetDirectionX > 0 ? bounds.maxX : bounds.minX;
  let targetY = startY + slope * (targetX - startX);
  return { x: targetX, y: targetY };
}

// Renders Glowing Multi-Layer Candle & Objects
function drawOpticalGraphic(x, baseY, topY, type, isImage, isReal, m = 1.0) {
  let h = baseY - topY; // Positive if upright, negative if inverted
  let absH = Math.abs(h);
  let isUpright = h >= 0;

  ctx.save();

  if (type === 'candle') {
    let w = 8;
    let wickHeight = 6;
    let candleBodyTop = baseY - h + (isUpright ? 14 : -14);

    if (isImage && !isReal) {
      ctx.globalAlpha = 0.7; // Ghosted virtual image
    }

    // 1. Wax Candle Body
    ctx.fillStyle = isImage ? (isReal ? '#94a3b8' : '#64748b') : '#e2e8f0';
    ctx.fillRect(x - w / 2, Math.min(baseY, candleBodyTop), w, Math.abs(baseY - candleBodyTop));

    // Candle Top Rim
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(x, candleBodyTop, w / 2, 2, 0, 0, 2 * Math.PI);
    ctx.fill();

    // 2. Black Wick
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, candleBodyTop);
    let wickEndY = candleBodyTop - (isUpright ? wickHeight : -wickHeight);
    ctx.lineTo(x, wickEndY);
    ctx.stroke();

    // 3. Real Glowing Flame
    let flameCenterY = topY + (isUpright ? 4 : -4);
    let flickerY = Math.sin(flameFlicker) * 1.5;
    let flickerW = Math.cos(flameFlicker * 1.2) * 0.8;

    // Ambient Radial Light Halo (Glow)
    let haloGrad = ctx.createRadialGradient(x, flameCenterY, 2, x, flameCenterY, 28);
    haloGrad.addColorStop(0, OpticalColors.flameHalo);
    haloGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(x, flameCenterY, 28, 0, 2 * Math.PI);
    ctx.fill();

    // Outer Orange Flame Body
    ctx.fillStyle = OpticalColors.flameOuter;
    ctx.beginPath();
    ctx.ellipse(x, flameCenterY + flickerY, 5 + flickerW, 8, 0, 0, 2 * Math.PI);
    ctx.fill();

    // Mid Yellow Warmth
    ctx.fillStyle = OpticalColors.flameMid;
    ctx.beginPath();
    ctx.ellipse(x, flameCenterY + flickerY * 0.8, 3.5 + flickerW * 0.6, 6, 0, 0, 2 * Math.PI);
    ctx.fill();

    // Inner White-Hot Core
    ctx.fillStyle = OpticalColors.flameCore;
    ctx.beginPath();
    ctx.ellipse(x, flameCenterY + flickerY * 0.5, 1.8, 3.5, 0, 0, 2 * Math.PI);
    ctx.fill();

  } else if (type === 'custom' && ImageEngine.isCustomLoaded) {
    let img = ImageEngine.customImage;
    let aspect = img.width / img.height;
    let cardWidth = absH * aspect;

    ctx.translate(x, baseY);
    if (!isUpright) ctx.scale(1, -1);
    if (isImage && !isReal) ctx.globalAlpha = 0.65;

    ctx.drawImage(img, -cardWidth / 2, -absH, cardWidth, absH);
    ctx.strokeStyle = isImage ? (isReal ? 'var(--text-main)' : 'var(--text-dim)') : 'var(--text-main)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-cardWidth / 2, -absH, cardWidth, absH);

  } else if (type === 'letter_f') {
    let aspect = letterFCanvas.width / letterFCanvas.height;
    let cardWidth = absH * aspect;

    ctx.translate(x, baseY);
    if (!isUpright) ctx.scale(1, -1);
    if (isImage && !isReal) ctx.globalAlpha = 0.65;

    ctx.drawImage(letterFCanvas, -cardWidth / 2, -absH, cardWidth, absH);
    ctx.strokeStyle = isImage ? (isReal ? 'var(--text-main)' : 'var(--text-dim)') : 'var(--text-main)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-cardWidth / 2, -absH, cardWidth, absH);

  } else if (type === 'pin') {
    ctx.strokeStyle = isImage ? (isReal ? '#38bdf8' : '#f43f5e') : '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x, topY);
    ctx.stroke();

    ctx.fillStyle = isImage ? (isReal ? '#38bdf8' : '#f43f5e') : '#38bdf8';
    ctx.beginPath();
    ctx.arc(x, topY, 4, 0, 2 * Math.PI);
    ctx.fill();

  } else {
    // Arrow
    ctx.strokeStyle = isImage ? (isReal ? '#38bdf8' : '#f43f5e') : '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x, topY);
    let dir = isUpright ? 1 : -1;
    ctx.lineTo(x - 4, topY + (8 * dir));
    ctx.moveTo(x, topY);
    ctx.lineTo(x + 4, topY + (8 * dir));
    ctx.stroke();
  }

  ctx.restore();
}

function render() {
  State.zoom += (State.targetZoom - State.zoom) * 0.12;

  const width = viewport.clientWidth;
  const height = viewport.clientHeight;

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  ctx.translate(State.panX + State.ox, State.panY + State.oy);
  ctx.scale(State.zoom, State.zoom);
  ctx.translate(-State.ox, -State.oy);

  const ox = State.ox;
  const oy = State.oy;

  const bounds = {
    minX: ox - (State.panX + ox) / State.zoom - 60,
    maxX: ox + (width - State.panX - ox) / State.zoom + 60,
    minY: oy - (State.panY + oy) / State.zoom - 60,
    maxY: oy + (height - State.panY - oy) / State.zoom + 60
  };

  // Coordinate Grid
  ctx.strokeStyle = getCSS('--grid');
  ctx.lineWidth = 1 / State.zoom;
  ctx.beginPath();
  let startGridX = Math.floor(bounds.minX / 20) * 20;
  let endGridX = Math.ceil(bounds.maxX / 20) * 20;
  let startGridY = Math.floor(bounds.minY / 20) * 20;
  let endGridY = Math.ceil(bounds.maxY / 20) * 20;

  for (let x = startGridX; x <= endGridX; x += 20) { ctx.moveTo(x, bounds.minY); ctx.lineTo(x, bounds.maxY); }
  for (let y = startGridY; y <= endGridY; y += 20) { ctx.moveTo(bounds.minX, y); ctx.lineTo(bounds.maxX, y); }
  ctx.stroke();

  // Metric cm Ticks on Axis
  ctx.strokeStyle = getCSS('--border-strong');
  ctx.fillStyle = getCSS('--text-dim');
  ctx.font = '8px "SF Mono", monospace';
  ctx.textAlign = 'center';
  for (let x = Math.floor(bounds.minX / 50) * 50; x <= bounds.maxX; x += 50) {
    ctx.beginPath();
    ctx.moveTo(ox + (x - ox), oy - 3);
    ctx.lineTo(ox + (x - ox), oy + 3);
    ctx.stroke();
    let val = Math.round((x - ox) / 10);
    if (val !== 0 && Math.abs(val) % 10 === 0) {
      ctx.fillText(`${val}`, x, oy + 12);
    }
  }

  // Principal Axis
  ctx.strokeStyle = getCSS('--axis');
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(bounds.minX, oy);
  ctx.lineTo(bounds.maxX, oy);
  ctx.stroke();

  const results = solveOptics();
  updateTelemetry(results);

  const { f_signed, u_signed, ho_signed, v_signed, m, hi, isLens, isReal } = results;
  const Fx = ox + f_signed;
  const Cx = ox + (2 * f_signed);
  const R = Math.abs(2 * State.f);

  let maxAp = Math.max(R * 0.98, State.aperture);
  let ap = Math.min(State.aperture, maxAp);

  // Complete Sphere Guide
  if (State.showSphereGuide) {
    ctx.save();
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 1.2;

    if (isLens) {
      ctx.beginPath();
      ctx.arc(ox - R, oy, R, 0, 2 * Math.PI);
      ctx.arc(ox + R, oy, R, 0, 2 * Math.PI);
      ctx.stroke();
    } else {
      const isConcave = State.type.startsWith('concave');
      const sphereCenterX = isConcave ? (ox + R) : (ox - R);
      ctx.beginPath();
      ctx.arc(sphereCenterX, oy, R, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Cardinal Points F & C
  function drawPoint(x, label, isDraggable) {
    ctx.strokeStyle = isDraggable ? '#38bdf8' : getCSS('--border-strong');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, oy - 5);
    ctx.lineTo(x, oy + 5);
    ctx.stroke();

    if (isDraggable) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(x, oy, 2.5, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.fillStyle = isDraggable ? '#38bdf8' : getCSS('--text-muted');
    ctx.font = '10px "SF Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, oy + 16);
  }

  drawPoint(Fx, isLens ? 'F₁' : 'F', true);
  drawPoint(Cx, isLens ? '2F₁' : 'C', false);
  if (isLens) {
    drawPoint(ox - f_signed, 'F₂', false);
    drawPoint(ox - (2 * f_signed), '2F₂', false);
  }

  // Optical Element
  ctx.strokeStyle = getCSS('--optic-body');
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  const isConcave = State.type.startsWith('concave');
  const isMirror = State.type.includes('mirror');

  let lensThickness = Math.max(6, Math.min(24, (2400 / State.f)));
  let arcRatio = Math.min(0.98, ap / R);
  let arc = Math.asin(arcRatio);

  if (State.type === 'concave_mirror') {
    ctx.arc(ox + R, oy, R, Math.PI - arc, Math.PI + arc);
  } else if (State.type === 'convex_mirror') {
    ctx.arc(ox - R, oy, R, -arc, arc);
  } else if (State.type === 'convex_lens') {
    ctx.ellipse(ox, oy, lensThickness / 2, ap, 0, 0, 2 * Math.PI);
  } else if (State.type === 'concave_lens') {
    ctx.moveTo(ox - lensThickness / 2, oy - ap);
    ctx.lineTo(ox - lensThickness / 2, oy + ap);
    ctx.moveTo(ox + lensThickness / 2, oy - ap);
    ctx.lineTo(ox + lensThickness / 2, oy + ap);
  }
  ctx.stroke();

  ctx.fillStyle = getCSS('--text-dim');
  ctx.font = '9px "SF Mono", monospace';
  ctx.fillText('P/O', ox, oy - 8);

  // Draw Object (AB)
  const objX = ox + u_signed;
  const objTopY = oy - ho_signed;
  drawOpticalGraphic(objX, oy, objTopY, State.objectType, false, false);

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(objX, objTopY, 2.5, 0, 2 * Math.PI);
  ctx.fill();

  ctx.fillStyle = getCSS('--text-main');
  ctx.font = '9px "SF Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('OBJ', objX, objTopY - (ho_signed >= 0 ? 8 : -14));

  // Draw Image & High-Contrast Rays
  if (isFinite(v_signed)) {
    const imgX = ox + v_signed;
    const imgTopY = oy - hi;

    drawOpticalGraphic(imgX, oy, imgTopY, State.objectType, true, isReal, m);
    ctx.fillStyle = isReal ? '#38bdf8' : OpticalColors.rayVirt;
    ctx.fillText('IMG', imgX, imgTopY + (hi >= 0 ? -8 : 14));

    function getHitX(y) {
      if (!isMirror) return ox;
      let dy = y - oy;
      let sagitta = R - Math.sqrt(Math.max(0, R * R - dy * dy));
      return isConcave ? ox + sagitta : ox - sagitta;
    }

    // -------------------------------------------------------------
    // RAY 1 (Cyan): Parallel -> Focus
    // -------------------------------------------------------------
    let hitX1 = getHitX(objTopY);
    drawDottedRay(objX, objTopY, hitX1, objTopY, OpticalColors.ray1, pulseOffset, [8, 8]);

    let targetF1 = (!isLens && State.type === 'concave_mirror') ? Fx : (isLens && State.type === 'convex_lens' ? (ox - f_signed) : Fx);
    let slope1 = (oy - objTopY) / (targetF1 - hitX1);
    let dir1 = isLens ? 1 : -1;
    let ray1End = castRayToBounds(hitX1, objTopY, slope1, dir1, bounds);
    drawDottedRay(hitX1, objTopY, ray1End.x, ray1End.y, OpticalColors.ray1, pulseOffset, [8, 8]);

    if (!isReal) {
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = OpticalColors.rayVirt;
      ctx.beginPath();
      ctx.moveTo(hitX1, objTopY);
      ctx.lineTo(imgX, imgTopY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // -------------------------------------------------------------
    // RAY 2 (Amber): Through Focus -> Parallel
    // -------------------------------------------------------------
    let focalPointX = (!isLens && State.type === 'concave_mirror') ? Fx : (isLens && State.type === 'convex_lens' ? Fx : (isLens ? ox - f_signed : Fx));
    let slope2_in = (oy - objTopY) / (focalPointX - objX);
    let hitY2 = objTopY + slope2_in * (ox - objX);
    let hitX2 = getHitX(hitY2);

    if (Math.abs(hitY2 - oy) <= ap) {
      drawDottedRay(objX, objTopY, hitX2, hitY2, OpticalColors.ray2, pulseOffset, [5, 6]);
      let dir2 = isLens ? 1 : -1;
      let ray2End = { x: dir2 > 0 ? bounds.maxX : bounds.minX, y: hitY2 };
      drawDottedRay(hitX2, hitY2, ray2End.x, ray2End.y, OpticalColors.ray2, pulseOffset, [5, 6]);

      if (!isReal) {
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = OpticalColors.rayVirt;
        ctx.beginPath();
        ctx.moveTo(hitX2, hitY2);
        ctx.lineTo(imgX, imgTopY);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // -------------------------------------------------------------
    // RAY 3 (Emerald): Optical Center / Center of Curvature
    // -------------------------------------------------------------
    if (isLens) {
      let slope3 = (oy - objTopY) / (ox - objX);
      let ray3End = castRayToBounds(objX, objTopY, slope3, 1, bounds);
      drawDottedRay(objX, objTopY, ray3End.x, ray3End.y, OpticalColors.ray3, pulseOffset, [3, 4]);
    } else {
      let slope3 = (oy - objTopY) / (Cx - objX);
      let hitY3 = objTopY + slope3 * (ox - objX);
      let hitX3 = getHitX(hitY3);
      drawDottedRay(objX, objTopY, hitX3, hitY3, OpticalColors.ray3, pulseOffset, [3, 4]);
      let ray3End = castRayToBounds(hitX3, hitY3, slope3, -1, bounds);
      drawDottedRay(hitX3, hitY3, ray3End.x, ray3End.y, OpticalColors.ray3, pulseOffset, [3, 4]);
    }

    if (!isReal) {
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = OpticalColors.rayVirt;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(imgX, imgTopY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  ctx.restore();
}

function animate() {
  pulseOffset = (pulseOffset + 0.25) % 20;
  flameFlicker += 0.12;
  render();
  requestAnimationFrame(animate);
}

function toWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const screenX = clientX - rect.left;
  const screenY = clientY - rect.top;

  const worldX = (screenX - State.panX - State.ox) / State.zoom + State.ox;
  const worldY = (screenY - State.panY - State.oy) / State.zoom + State.oy;

  return { x: worldX, y: worldY };
}

let startX = 0, startY = 0;

canvas.addEventListener('pointerdown', (e) => {
  const pt = toWorld(e.clientX, e.clientY);
  const objX = State.ox + State.u;
  const objTopY = State.oy - State.ho;
  const isConcave = State.type.startsWith('concave');
  const Fx = State.ox + (isConcave ? -State.f : State.f);

  const hitRadius = 36 / State.zoom;

  if (Math.hypot(pt.x - objX, pt.y - objTopY) < hitRadius) {
    State.dragTarget = 'obj_height';
  } else if (Math.hypot(pt.x - objX, pt.y - State.oy) < hitRadius || Math.abs(pt.x - objX) < hitRadius) {
    State.dragTarget = 'obj_pos';
  } else if (Math.hypot(pt.x - Fx, pt.y - State.oy) < hitRadius) {
    State.dragTarget = 'focal_point';
  } else if (Math.hypot(pt.x - State.ox, Math.abs(pt.y - State.oy) - State.aperture) < hitRadius) {
    State.dragTarget = 'aperture';
  } else {
    State.dragTarget = 'pan';
    startX = e.clientX - State.panX;
    startY = e.clientY - State.panY;
  }
});

window.addEventListener('pointermove', (e) => {
  if (!State.dragTarget) return;
  const pt = toWorld(e.clientX, e.clientY);

  if (State.dragTarget === 'obj_pos') {
    let newU = pt.x - State.ox;
    if (newU < -10) State.u = newU;
    document.querySelectorAll('.snap-btn').forEach(b => b.classList.remove('active'));
  } else if (State.dragTarget === 'obj_height') {
    State.ho = State.oy - pt.y;
  } else if (State.dragTarget === 'focal_point') {
    let newF = Math.abs(pt.x - State.ox);
    if (newF >= 40 && newF <= 400) {
      State.f = newF;
    }
  } else if (State.dragTarget === 'aperture') {
    let newAp = Math.abs(pt.y - State.oy);
    if (newAp >= 30) {
      State.aperture = newAp;
    }
  } else if (State.dragTarget === 'pan') {
    State.panX = e.clientX - startX;
    State.panY = e.clientY - startY;
  }
});

window.addEventListener('pointerup', () => State.dragTarget = null);

// Viewport Controls
document.getElementById('btnZoomIn').addEventListener('click', () => {
  State.targetZoom = Math.min(2.4, State.targetZoom * 1.25);
});
document.getElementById('btnZoomOut').addEventListener('click', () => {
  State.targetZoom = Math.max(0.4, State.targetZoom / 1.25);
});
document.getElementById('btnResetView').addEventListener('click', () => {
  State.targetZoom = 1.0;
  State.panX = 0;
  State.panY = 0;
  State.u = -240;
  State.f = 120;
  State.ho = 60;
  State.aperture = 140;
});

// Sphere Guide Toggle
document.getElementById('btnSphereGuide').addEventListener('click', (e) => {
  State.showSphereGuide = !State.showSphereGuide;
  e.target.classList.toggle('active', State.showSphereGuide);
});

// Theme Toggle
document.getElementById('themeToggle').addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
});

// File Upload Handler
const fileInput = document.getElementById('fileInput');
document.getElementById('btnUpload').addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) {
    ImageEngine.loadFromDevice(e.target.files[0], () => {
      State.objectType = 'custom';
      document.getElementById('objectTypeSelect').value = 'custom';
    });
  }
});

document.getElementById('objectTypeSelect').addEventListener('change', (e) => {
  if (e.target.value === 'custom') {
    if (!ImageEngine.isCustomLoaded) {
      fileInput.click();
    } else {
      State.objectType = 'custom';
    }
  } else {
    State.objectType = e.target.value;
  }
});

document.getElementById('opticSelect').addEventListener('change', (e) => State.type = e.target.value);

document.getElementById('landmarkBar').addEventListener('click', (e) => {
  const btn = e.target.closest('.snap-btn');
  if (!btn) return;
  document.querySelectorAll('.snap-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const f = Math.abs(State.f);
  switch (btn.dataset.snap) {
    case 'infinity': State.u = -500; break;
    case 'beyond_c': State.u = -(2 * f + 80); break;
    case 'at_c': State.u = -(2 * f); break;
    case 'between_c_f': State.u = -(1.5 * f); break;
    case 'at_f': State.u = -f; break;
    case 'between_f_p': State.u = -(0.5 * f); break;
  }
});

resizeCanvas();
animate();

