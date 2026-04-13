/* ═══════════════════════════════════════════════
   drill.js  —  Disk structure drill-down
   Anime.js powered, high-res canvas
═══════════════════════════════════════════════ */

const DRILL_STEPS = [
  {
    label: 'The Casing',
    caption: 'A hard disk drive (HDD) is a sealed metal enclosure. Everything that stores your data lives inside this box, protected from dust and vibration.',
  },
  {
    label: 'Platters',
    caption: 'Inside are multiple rigid platters stacked on a central spindle. Each platter is coated with a magnetic material. Data is written as microscopic magnetic regions across the surface. They spin continuously at 5,400 to 7,200 RPM.',
  },
  {
    label: 'Tracks',
    caption: 'Each platter surface is divided into concentric rings called tracks. Track 0 is the outermost ring; track 199 is the innermost. Every byte of data lives at a specific track number. This is the address the OS uses.',
  },
  {
    label: 'Sectors',
    caption: 'Each track is further split into arc-shaped wedges called sectors, typically 512 bytes or 4 KB each. A complete disk address is: platter + track + sector. The OS requests data by specifying all three.',
  },
  {
    label: 'Read Head',
    caption: 'One read/write head per platter surface is mounted on a shared arm assembly. The head floats nanometres above the spinning surface and reads or writes magnetically. Moving to a different track requires the arm to physically seek to it.',
  },
  {
    label: 'Cylinder',
    caption: 'The same track number across all platters forms a cylinder. Because all heads are attached to one arm, seeking to a cylinder costs only one movement regardless of how many platters are involved. Cylinders matter for multi-platter efficiency.',
  },
];

let drillStep = 0;
let activeView = 'perspective';

let perspCanvas, topCanvas, pCtx, tCtx;

/* ── High-DPI helper ── */
function setHiDPI(canvas, ctx, cssW, cssH) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = cssW * dpr;
  canvas.height = cssH * dpr;
  canvas.style.width  = cssW + 'px';
  canvas.style.height = cssH + 'px';
  ctx.scale(dpr, dpr);
  return { w: cssW, h: cssH, dpr };
}

let pDim = { w: 600, h: 380 };
let tDim = { w: 600, h: 380 };

function resizeDrill() {
  if (!perspCanvas) return;
  const wrap = document.getElementById('drill-stage');
  if (!wrap) return;
  const cssW = wrap.clientWidth;
  const cssH = Math.min(cssW * 0.62, 400);
  pDim = setHiDPI(perspCanvas, pCtx, cssW, cssH);
  tDim = setHiDPI(topCanvas,   tCtx, cssW, cssH);
  drawPerspective();
  drawTopView();
}

/* ════════════════════════════════════════════
   PERSPECTIVE VIEW
════════════════════════════════════════════ */
function drawPerspective() {
  const { w, h } = pDim;
  pCtx.clearRect(0, 0, w, h);

  // dark bg
  pCtx.fillStyle = '#0f1018';
  pCtx.fillRect(0, 0, w, h);

  const cx      = w * 0.36;
  const baseY   = h * 0.80;
  const platRx  = w * 0.23;
  const platRy  = platRx * 0.22;
  const gap     = h * 0.18;
  const nPlatt  = 3;
  const show    = drillStep >= 1 ? nPlatt : 0;

  /* arm assembly */
  if (drillStep >= 4) {
    const ax  = cx + platRx + w * 0.06;
    const top = baseY - gap * (nPlatt - 1) - h * 0.22;
    const bot = baseY + platRy + h * 0.05;
    pCtx.fillStyle = '#4a7bde';
    pCtx.beginPath();
    roundRect2(pCtx, ax - 5, top, 10, bot - top, 5);
    pCtx.fill();
    label(pCtx, ax + 14, (top + bot) / 2, 'arm assembly', '#8db4f5', 10, 'left');
  }

  /* platters */
  for (let p = show - 1; p >= 0; p--) {
    const py = baseY - p * gap;
    drawPlatter(w, h, cx, py, platRx, platRy, p, drillStep);
  }

  /* spindle */
  if (drillStep >= 1) {
    const top = baseY - gap * (nPlatt - 1) - h * 0.12;
    pCtx.fillStyle = '#4a7bde';
    pCtx.beginPath();
    pCtx.ellipse(cx, top, 6, 2.5, 0, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.fillRect(cx - 3.5, top, 7, baseY - top + platRy * 0.5);
    pCtx.beginPath();
    pCtx.ellipse(cx, baseY + platRy * 0.5, 6, 2.5, 0, 0, Math.PI * 2);
    pCtx.fill();
    label(pCtx, cx - platRx * 0.55, top - 12, 'spindle', '#8db4f5', 10, 'left');
  }

  /* rotation arrow */
  if (drillStep >= 1) {
    const ry = baseY + platRy + h * 0.04;
    pCtx.strokeStyle = '#5a5d7a';
    pCtx.lineWidth = 1.5;
    pCtx.beginPath();
    pCtx.arc(cx - 24, ry, 22, Math.PI * 0.35, Math.PI * 1.65);
    pCtx.stroke();
    const ea = Math.PI * 1.65;
    const ex = cx - 24 + Math.cos(ea) * 22;
    const ey = ry + Math.sin(ea) * 22;
    arrowHead(pCtx, ex - 5, ey - 3, ex, ey, '#5a5d7a');
    label(pCtx, cx - 24, ry + 14, 'rotation', '#5a5d7a', 10, 'center');
  }

  /* cylinder highlight */
  if (drillStep >= 5) {
    const cylR = platRx * 0.56;
    for (let p = 0; p < nPlatt; p++) {
      const py = baseY - p * gap;
      pCtx.strokeStyle = 'rgba(240,123,63,0.55)';
      pCtx.lineWidth = 1.5;
      pCtx.setLineDash([5, 3]);
      pCtx.beginPath();
      pCtx.ellipse(cx, py, cylR, cylR * 0.22, 0, 0, Math.PI * 2);
      pCtx.stroke();
      pCtx.setLineDash([]);
    }
    pCtx.strokeStyle = 'rgba(240,123,63,0.25)';
    pCtx.lineWidth = 0.75;
    pCtx.setLineDash([4, 4]);
    const cylR2 = platRx * 0.56;
    pCtx.beginPath();
    pCtx.moveTo(cx - cylR2, baseY);
    pCtx.lineTo(cx - cylR2, baseY - gap * (nPlatt - 1));
    pCtx.moveTo(cx + cylR2, baseY);
    pCtx.lineTo(cx + cylR2, baseY - gap * (nPlatt - 1));
    pCtx.stroke();
    pCtx.setLineDash([]);
    label(pCtx, cx + cylR2 + 10, baseY - gap * 1.2, 'cylinder c', '#f07b3f', 10, 'left');
  }

  updateCaption();
}

function drawPlatter(w, h, cx, cy, rx, ry, idx, step) {
  /* body */
  pCtx.fillStyle = '#1a1b28';
  pCtx.strokeStyle = '#2e3050';
  pCtx.lineWidth = 0.75;
  pCtx.beginPath();
  pCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  pCtx.fill();
  pCtx.stroke();

  /* sheen */
  const sheenGrad = pCtx.createLinearGradient(cx - rx, cy - ry * 0.5, cx + rx * 0.3, cy + ry * 0.3);
  sheenGrad.addColorStop(0, 'rgba(141,180,245,0.06)');
  sheenGrad.addColorStop(1, 'rgba(0,0,0,0)');
  pCtx.fillStyle = sheenGrad;
  pCtx.beginPath();
  pCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  pCtx.fill();

  /* tracks */
  if (step >= 2) {
    const fracs = [0.90, 0.74, 0.58, 0.42, 0.26];
    fracs.forEach((f, i) => {
      pCtx.strokeStyle = `rgba(91,141,238,${0.22 - i * 0.02})`;
      pCtx.lineWidth = 0.75;
      pCtx.beginPath();
      pCtx.ellipse(cx, cy, rx * f, ry * f, 0, 0, Math.PI * 2);
      pCtx.stroke();
    });
    if (idx === 0) label(pCtx, cx - rx * 0.6, cy - ry * 0.9 - 10, 'track t', '#8db4f5', 10, 'left');
  }

  /* sectors */
  if (step >= 3 && idx === 0) {
    const N = 8;
    for (let s = 0; s < N; s++) {
      const a1 = (s / N) * Math.PI * 2 - Math.PI / 2;
      const a2 = ((s + 1) / N) * Math.PI * 2 - Math.PI / 2;
      if (s === 1 || s === 2) {
        pCtx.fillStyle = s === 1 ? 'rgba(240,123,63,0.30)' : 'rgba(56,217,169,0.20)';
        pCtx.beginPath();
        pCtx.ellipse(cx, cy, rx * 0.90, ry * 0.90, 0, a1, a2);
        const x2 = cx + Math.cos(a2) * rx * 0.74, y2 = cy + Math.sin(a2) * ry * 0.74;
        pCtx.lineTo(x2, y2);
        pCtx.ellipse(cx, cy, rx * 0.74, ry * 0.74, 0, a2, a1, true);
        pCtx.closePath();
        pCtx.fill();
      }
      pCtx.strokeStyle = 'rgba(91,141,238,0.18)';
      pCtx.lineWidth = 0.5;
      pCtx.beginPath();
      pCtx.moveTo(cx + Math.cos(a1) * rx * 0.26, cy + Math.sin(a1) * ry * 0.26);
      pCtx.lineTo(cx + Math.cos(a1) * rx * 0.90, cy + Math.sin(a1) * ry * 0.90);
      pCtx.stroke();
    }
    label(pCtx, cx + rx * 0.65, cy - ry * 0.55, 'sector s', '#f07b3f', 10, 'left');
  }

  /* hub */
  pCtx.fillStyle = '#0f1018';
  pCtx.beginPath();
  pCtx.ellipse(cx, cy, rx * 0.11, ry * 0.11, 0, 0, Math.PI * 2);
  pCtx.fill();

  /* arm + head */
  if (step >= 4) {
    const armX  = cx + rx + w * 0.05;
    const headX = cx + rx * 0.60;
    pCtx.fillStyle = '#6a8dbd';
    pCtx.fillRect(headX, cy - 2.5, armX - headX, 4);

    pCtx.fillStyle = '#0f1018';
    pCtx.strokeStyle = '#f07b3f';
    pCtx.lineWidth = 1.5;
    pCtx.shadowColor = '#f07b3f';
    pCtx.shadowBlur = 7;
    pCtx.beginPath();
    roundRect2(pCtx, headX - 5, cy - 5, 11, 10, 2);
    pCtx.fill();
    pCtx.stroke();
    pCtx.shadowBlur = 0;

    if (idx === 0) {
      label(pCtx, headX + 20, cy + 18, 'read-write head', '#f07b3f', 10, 'left');
      label(pCtx, headX + 20, cy + 30, 'arm', '#8db4f5', 10, 'left');
    }
  }

  if (step >= 1 && idx === 0) {
    label(pCtx, cx - rx - 10, cy + ry * 0.6 + 6, 'platter', '#5a5d7a', 10, 'right');
  }
}

/* ════════════════════════════════════════════
   TOP VIEW
════════════════════════════════════════════ */
function drawTopView() {
  const { w, h } = tDim;
  tCtx.clearRect(0, 0, w, h);
  tCtx.fillStyle = '#0f1018';
  tCtx.fillRect(0, 0, w, h);

  const cx = w / 2, cy = h / 2;
  const maxR = Math.min(w, h) * 0.40;
  const N = 8;

  /* platter body */
  tCtx.fillStyle = '#1a1b28';
  tCtx.beginPath();
  tCtx.arc(cx, cy, maxR, 0, Math.PI * 2);
  tCtx.fill();

  /* subtle sheen */
  const sheenGrad = tCtx.createRadialGradient(cx - maxR * 0.3, cy - maxR * 0.3, 0, cx, cy, maxR);
  sheenGrad.addColorStop(0, 'rgba(141,180,245,0.07)');
  sheenGrad.addColorStop(1, 'rgba(0,0,0,0)');
  tCtx.fillStyle = sheenGrad;
  tCtx.beginPath();
  tCtx.arc(cx, cy, maxR, 0, Math.PI * 2);
  tCtx.fill();

  /* sector wedges */
  if (drillStep >= 3) {
    for (let s = 0; s < N; s++) {
      const a1 = (s / N) * Math.PI * 2 - Math.PI / 2;
      const a2 = ((s + 1) / N) * Math.PI * 2 - Math.PI / 2;
      /* dividers */
      tCtx.strokeStyle = 'rgba(91,141,238,0.16)';
      tCtx.lineWidth = 0.75;
      tCtx.beginPath();
      tCtx.moveTo(cx + Math.cos(a1) * maxR * 0.17, cy + Math.sin(a1) * maxR * 0.17);
      tCtx.lineTo(cx + Math.cos(a1) * maxR, cy + Math.sin(a1) * maxR);
      tCtx.stroke();
      /* highlight sectors 1 and 2 */
      if (s === 1 || s === 2) {
        const r1 = maxR * 0.53, r2 = maxR * 0.80;
        tCtx.fillStyle = s === 1 ? 'rgba(240,123,63,0.35)' : 'rgba(56,217,169,0.22)';
        tCtx.beginPath();
        tCtx.arc(cx, cy, r2, a1, a2);
        tCtx.arc(cx, cy, r1, a2, a1, true);
        tCtx.closePath();
        tCtx.fill();
      }
    }
    /* inter-sector gap (pink strip) */
    const gA = (1.5 / N) * Math.PI * 2 - Math.PI / 2;
    const gW = (0.06 / N) * Math.PI * 2;
    tCtx.fillStyle = 'rgba(244,160,180,0.32)';
    tCtx.beginPath();
    tCtx.arc(cx, cy, maxR * 0.83, gA - gW, gA + gW);
    tCtx.arc(cx, cy, maxR * 0.52, gA + gW, gA - gW, true);
    tCtx.closePath();
    tCtx.fill();
  }

  /* track rings */
  if (drillStep >= 2) {
    const fracs = [0.95, 0.78, 0.61, 0.44, 0.27];
    fracs.forEach((f, i) => {
      tCtx.strokeStyle = `rgba(91,141,238,${i < 2 ? 0.35 - i * 0.05 : 0.14})`;
      tCtx.lineWidth = i < 2 ? 1 : 0.6;
      tCtx.beginPath();
      tCtx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
      tCtx.stroke();
    });

    /* inter-track gap double arrow */
    if (drillStep >= 3) {
      const t1 = maxR * 0.95, t2 = maxR * 0.78;
      const ga = 0.4;
      const gx1 = cx + Math.cos(ga) * t1, gy1 = cy + Math.sin(ga) * t1;
      const gx2 = cx + Math.cos(ga) * t2, gy2 = cy + Math.sin(ga) * t2;
      tCtx.strokeStyle = '#5a5d7a';
      tCtx.lineWidth = 1;
      tCtx.beginPath(); tCtx.moveTo(gx1, gy1); tCtx.lineTo(gx2, gy2); tCtx.stroke();
      arrowHead(tCtx, gx2 + 2, gy2 + 2, gx1, gy1, '#5a5d7a');
      arrowHead(tCtx, gx1 - 2, gy1 - 2, gx2, gy2, '#5a5d7a');
      label(tCtx, gx1 + 12, gy1 - 8, 'inter-track gap', '#5a5d7a', 10, 'left');
    }

    /* track label */
    const la = 0.32;
    label(tCtx, cx + Math.cos(la) * maxR * 0.86 + 10, cy + Math.sin(la) * maxR * 0.86 - 6, 'Tracks', '#8db4f5', 11, 'left');
  }

  /* sector label */
  if (drillStep >= 3) {
    const la2 = 1.25;
    label(tCtx, cx + Math.cos(la2) * maxR * 0.68 - 55, cy + Math.sin(la2) * maxR * 0.68 - 8, 'Sectors', '#f07b3f', 11, 'left');
    label(tCtx, cx - maxR * 0.9, cy - maxR * 0.52, 'Inter-sector gap', '#e898b0', 10, 'left');
  }

  /* center hole */
  tCtx.fillStyle = '#0b0c10';
  tCtx.beginPath();
  tCtx.arc(cx, cy, maxR * 0.15, 0, Math.PI * 2);
  tCtx.fill();
  tCtx.strokeStyle = '#2e3050';
  tCtx.lineWidth = 1;
  tCtx.beginPath();
  tCtx.arc(cx, cy, maxR * 0.15, 0, Math.PI * 2);
  tCtx.stroke();
  /* spindle dot */
  tCtx.fillStyle = '#5b8dee';
  tCtx.beginPath();
  tCtx.arc(cx, cy, 5, 0, Math.PI * 2);
  tCtx.fill();

  /* read head */
  if (drillStep >= 4) {
    const ha = -0.9, hr = maxR * 0.67;
    const hx = cx + Math.cos(ha) * hr, hy = cy + Math.sin(ha) * hr;
    /* arm */
    tCtx.strokeStyle = '#6a8dbd';
    tCtx.lineWidth = 2.5;
    tCtx.lineCap = 'round';
    tCtx.beginPath(); tCtx.moveTo(cx, cy); tCtx.lineTo(hx, hy); tCtx.stroke();
    /* head dot */
    tCtx.shadowColor = '#f07b3f'; tCtx.shadowBlur = 14;
    tCtx.fillStyle = '#f07b3f';
    tCtx.beginPath(); tCtx.arc(hx, hy, 7, 0, Math.PI * 2); tCtx.fill();
    tCtx.shadowBlur = 0;
    /* track ring */
    tCtx.strokeStyle = 'rgba(240,123,63,0.45)';
    tCtx.lineWidth = 1.5;
    tCtx.setLineDash([6, 3]);
    tCtx.beginPath(); tCtx.arc(cx, cy, hr, 0, Math.PI * 2); tCtx.stroke();
    tCtx.setLineDash([]);
  }

  /* cylinder label at step 5 */
  if (drillStep >= 5) {
    const la3 = 2.6;
    label(tCtx, cx + Math.cos(la3) * maxR * 0.60 - 55, cy + Math.sin(la3) * maxR * 0.60, 'Cylinder', '#f07b3f', 11, 'left');
  }

  updateCaption();
}

/* ── helpers ── */
function label(ctx, x, y, text, color, size, align) {
  ctx.save();
  ctx.font = `${size || 11}px DM Mono, monospace`;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function arrowHead(ctx, fromX, fromY, toX, toY, color) {
  const a = Math.atan2(toY - fromY, toX - fromX);
  const l = 7;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - l * Math.cos(a - 0.38), toY - l * Math.sin(a - 0.38));
  ctx.lineTo(toX - l * Math.cos(a + 0.38), toY - l * Math.sin(a + 0.38));
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function roundRect2(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* ── Anime.js transition between steps ── */
function animateStepTransition(callback) {
  if (typeof anime === 'undefined') { callback(); return; }
  /* brief canvas opacity pulse using anime.js */
  const active = activeView === 'perspective' ? perspCanvas : topCanvas;
  anime({
    targets: active,
    opacity: [1, 0.35, 1],
    duration: 320,
    easing: 'easeInOutSine',
    complete: callback,
  });
}

/* ── caption + pills ── */
function updateCaption() {
  const box = document.getElementById('drill-caption-box');
  if (box) box.textContent = DRILL_STEPS[drillStep].caption;
  DRILL_STEPS.forEach((s, i) => {
    const pill = document.getElementById('spill-' + i);
    if (!pill) return;
    pill.className = 'step-pill' + (i === drillStep ? ' active' : i < drillStep ? ' done' : '');
  });
  const prev = document.getElementById('drill-prev');
  const next = document.getElementById('drill-next');
  if (prev) prev.disabled = drillStep === 0;
  if (next) {
    next.disabled = drillStep === DRILL_STEPS.length - 1;
    next.textContent = drillStep === DRILL_STEPS.length - 1 ? 'Done' : 'Next component';
  }
}

/* ── Public API ── */
window.drillStep = function(dir) {
  animateStepTransition(() => {
    drillStep = Math.max(0, Math.min(DRILL_STEPS.length - 1, drillStep + dir));
    drawPerspective();
    drawTopView();
  });
};
window.drillGoTo = function(idx) {
  animateStepTransition(() => {
    drillStep = idx;
    drawPerspective();
    drawTopView();
  });
};
window.drillSetView = function(view) {
  activeView = view;
  document.querySelectorAll('.view-tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
  document.querySelectorAll('.drill-canvas-layer').forEach(c => c.classList.toggle('active', c.dataset.view === view));
};

/* ── Init ── */
window.addEventListener('resize', resizeDrill);
window.addEventListener('load', () => {
  perspCanvas = document.getElementById('drill-perspective');
  topCanvas   = document.getElementById('drill-top');
  if (!perspCanvas || !topCanvas) return;
  pCtx = perspCanvas.getContext('2d');
  tCtx = topCanvas.getContext('2d');
  const pillsEl = document.getElementById('drill-pills');
  DRILL_STEPS.forEach((s, i) => {
    const p = document.createElement('button');
    p.className = 'step-pill' + (i === 0 ? ' active' : '');
    p.id = 'spill-' + i;
    p.textContent = s.label;
    p.onclick = () => window.drillGoTo(i);
    pillsEl.appendChild(p);
  });
  setTimeout(resizeDrill, 80);
  updateCaption();
});
