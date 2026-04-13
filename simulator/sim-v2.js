/* ═══════════════════════════════════════════════
   sim.js  —  Disk Scheduling Simulator
═══════════════════════════════════════════════ */

const ALGO_COLOR = {
  FCFS:  '#ff6b6b',
  SSTF:  '#ffd43b',
  SCAN:  '#8db4f5',
  LOOK:  '#38d9a9',
  CSCAN: '#f07b3f',
  CLOOK: '#b48aff',
};

/* ── simulation state ── */
let _seq     = [];   // full sequence from algo
let _maxCyl  = 199;
let _algo    = 'LOOK';
let _cursor  = 0;    // how many steps revealed so far
let _autoTimer = null;
let chartInstance = null;

/* ══════════════════════════════════════════════
   PUBLIC BUTTONS
══════════════════════════════════════════════ */

/* Run — compute & reset to step 0 ready for stepping */
function simInit() {
  if (_autoTimer) { clearInterval(_autoTimer); _autoTimer = null; }

  const queueRaw    = document.getElementById('track-queue').value;
  const queue       = queueRaw.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
  const initialHead = parseInt(document.getElementById('initial-head').value);
  _maxCyl           = parseInt(document.getElementById('max-cylinder').value) || 199;
  _algo             = document.getElementById('algo-select').value;

  if (!queue.length || isNaN(initialHead)) {
    alert('Please enter a valid track queue and initial head position.');
    return;
  }

  const result = runAlgo(_algo, queue, initialHead, _maxCyl);
  _seq    = result.sequence;
  _cursor = 0;

  /* enable step/auto */
  document.getElementById('btn-step').disabled = false;
  document.getElementById('btn-auto').disabled = false;
  document.getElementById('auto-label').textContent = 'Auto';
  document.getElementById('btn-auto').classList.remove('running');

  /* show stat row */
  document.getElementById('seek-result-container').classList.remove('hidden');
  document.getElementById('stat-algo-name').textContent = _algo;
  document.getElementById('stat-steps').textContent     = _seq.length - 1;
  document.getElementById('stat-total-seek').textContent = '0';

  /* hint */
  const hint = document.getElementById('chart-hint');
  if (hint) hint.textContent = _algo + '  —  press Step or Auto';

  /* draw empty chart (just starting point) */
  drawChart([_seq[0]], _maxCyl, _algo, true);
  document.getElementById('calc-table-container').classList.add('hidden');
}

/* Step — reveal one more point */
function simStep() {
  if (_cursor >= _seq.length - 1) return;
  _cursor++;
  _refreshView();
  if (_cursor >= _seq.length - 1) _onComplete();
}

/* Auto — play through all remaining steps */
function simAuto() {
  if (_autoTimer) {
    clearInterval(_autoTimer); _autoTimer = null;
    document.getElementById('auto-label').textContent = 'Auto';
    document.getElementById('btn-auto').classList.remove('running');
    return;
  }
  if (_cursor >= _seq.length - 1) return;
  document.getElementById('auto-label').textContent = 'Pause';
  document.getElementById('btn-auto').classList.add('running');
  _autoTimer = setInterval(function() {
    if (_cursor >= _seq.length - 1) {
      clearInterval(_autoTimer); _autoTimer = null;
      document.getElementById('auto-label').textContent = 'Auto';
      document.getElementById('btn-auto').classList.remove('running');
      _onComplete();
      return;
    }
    _cursor++;
    _refreshView();
  }, 420);
}

/* legacy — called by old onclick if any */
function runDiskSimulation() { simInit(); }

/* ── internal refresh ── */
function _refreshView() {
  const visible = _seq.slice(0, _cursor + 1);

  /* running seek total */
  let t = 0;
  for (let i = 0; i < visible.length - 1; i++) t += Math.abs(visible[i] - visible[i+1]);
  document.getElementById('stat-total-seek').textContent = t;
  document.getElementById('stat-steps').textContent = _cursor;

  const hint = document.getElementById('chart-hint');
  if (hint) hint.textContent = _algo + '  —  step ' + _cursor + ' / ' + (_seq.length - 1) + '  (' + t + ' tracks)';

  drawChart(visible, _maxCyl, _algo, _cursor < _seq.length - 1);
}

function _onComplete() {
  document.getElementById('btn-step').disabled = true;
  document.getElementById('btn-auto').disabled = true;
  const hint = document.getElementById('chart-hint');
  const total = _seq.slice(1).reduce((s,_,i) => s + Math.abs(_seq[i] - _seq[i+1]), 0);
  if (hint) hint.textContent = _algo + '  —  complete  (' + total + ' tracks total)';
  renderTable(_seq);
}

/* ══════════════════════════════════════════════
   ALGORITHMS
══════════════════════════════════════════════ */
function runAlgo(algo, queue, head, maxCyl) {
  switch (algo) {
    case 'FCFS':  return fcfs(queue, head);
    case 'SSTF':  return sstf(queue, head);
    case 'SCAN':  return scan(queue, head, maxCyl);
    case 'LOOK':  return look(queue, head);
    case 'CSCAN': return cscan(queue, head, maxCyl);
    case 'CLOOK': return clook(queue, head);
    default:      return fcfs(queue, head);
  }
}

function fcfs(queue, head) {
  const seq = [head, ...queue];
  let total = 0;
  for (let i = 0; i < seq.length - 1; i++) total += Math.abs(seq[i] - seq[i + 1]);
  return { sequence: seq, totalSeek: total };
}

function sstf(queue, head) {
  const seq = [head];
  const rem = [...queue];
  let cur = head, total = 0;
  while (rem.length) {
    let bi = 0, bd = Math.abs(cur - rem[0]);
    for (let i = 1; i < rem.length; i++) {
      const d = Math.abs(cur - rem[i]);
      if (d < bd) { bd = d; bi = i; }
    }
    total += bd;
    cur = rem.splice(bi, 1)[0];
    seq.push(cur);
  }
  return { sequence: seq, totalSeek: total };
}

function scan(queue, head, maxCyl) {
  const seq = [head];
  let cur = head, total = 0;
  const left  = queue.filter(x => x < head).sort((a, b) => a - b);
  const right = queue.filter(x => x >= head).sort((a, b) => a - b);

  for (const t of right) { total += Math.abs(cur - t); cur = t; seq.push(cur); }
  if (left.length) {
    if (cur !== maxCyl) { total += Math.abs(cur - maxCyl); cur = maxCyl; seq.push(cur); }
    for (const t of left.slice().reverse()) { total += Math.abs(cur - t); cur = t; seq.push(cur); }
  }
  return { sequence: seq, totalSeek: total };
}

function look(queue, head) {
  const seq = [head];
  let cur = head, total = 0;
  const left  = queue.filter(x => x < head).sort((a, b) => b - a);
  const right = queue.filter(x => x >= head).sort((a, b) => a - b);

  for (const t of right) { total += Math.abs(cur - t); cur = t; seq.push(cur); }
  for (const t of left)  { total += Math.abs(cur - t); cur = t; seq.push(cur); }
  return { sequence: seq, totalSeek: total };
}

function cscan(queue, head, maxCyl) {
  const seq = [head];
  let cur = head, total = 0;
  const left  = queue.filter(x => x < head).sort((a, b) => a - b);
  const right = queue.filter(x => x >= head).sort((a, b) => a - b);

  for (const t of right) { total += Math.abs(cur - t); cur = t; seq.push(cur); }
  if (left.length) {
    if (cur !== maxCyl) { total += Math.abs(cur - maxCyl); cur = maxCyl; seq.push(cur); }
    total += Math.abs(cur - 0); cur = 0; seq.push(cur);
    for (const t of left) { total += Math.abs(cur - t); cur = t; seq.push(cur); }
  }
  return { sequence: seq, totalSeek: total };
}

function clook(queue, head) {
  const seq = [head];
  let cur = head, total = 0;
  const left  = queue.filter(x => x < head).sort((a, b) => a - b);
  const right = queue.filter(x => x >= head).sort((a, b) => a - b);

  for (const t of right) { total += Math.abs(cur - t); cur = t; seq.push(cur); }
  if (left.length) {
    total += Math.abs(cur - left[0]); cur = left[0]; seq.push(cur);
    for (let i = 1; i < left.length; i++) { total += Math.abs(cur - left[i]); cur = left[i]; seq.push(cur); }
  }
  return { sequence: seq, totalSeek: total };
}

/* ══════════════════════════════════════════════
   CHART
══════════════════════════════════════════════ */
function drawChart(seq, maxCyl, algo, partial) {
  const canvas = document.getElementById('diskChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }

  const col = ALGO_COLOR[algo] || '#8db4f5';
  const pts = seq.map((track, i) => ({ x: track, y: i }));
  const n   = pts.length;
  /* only animate the newest point when stepping; no animation on full redraw */
  const dur = partial ? 350 : 0;

  const prevX = c => c.index === 0
    ? c.chart.scales.x.getPixelForValue(seq[0])
    : c.chart.scales.x.getPixelForValue(seq[c.index - 1]);
  const prevY = c => c.index === 0
    ? c.chart.scales.y.getPixelForValue(0)
    : c.chart.scales.y.getPixelForValue(c.index - 1);

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      datasets: [{
        label: 'Head path',
        data: pts,
        borderColor: col,
        backgroundColor: col + '20',
        borderWidth: 2.5,
        pointRadius: pts.map((_, i) => i === 0 ? 7 : i === pts.length - 1 ? 6 : 4),
        pointBackgroundColor: pts.map((_, i) => i === 0 ? '#ffffff' : col),
        pointBorderColor: pts.map((_, i) => i === 0 ? col : 'transparent'),
        pointBorderWidth: 2,
        tension: 0,
        fill: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: dur === 0 ? false : {
        x: {
          type: 'number', easing: 'easeInOutSine', duration: dur, from: prevX,
          delay: c => { if (c.type !== 'data' || c.xStarted) return 0; c.xStarted = true; return c.index * (dur / n); }
        },
        y: {
          type: 'number', easing: 'easeInOutSine', duration: dur, from: prevY,
          delay: c => { if (c.type !== 'data' || c.yStarted) return 0; c.yStarted = true; return c.index * (dur / n); }
        },
      },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#11121a', borderColor: '#262840', borderWidth: 1,
          titleColor: '#8a8db0', bodyColor: col, padding: 12, displayColors: false,
          titleFont: { family: 'DM Mono, monospace', size: 10 },
          bodyFont:  { family: 'DM Mono, monospace', size: 12 },
          callbacks: {
            title: ctx => 'Step ' + ctx[0].parsed.y,
            label: ctx => 'Track ' + ctx.parsed.x,
          }
        }
      },
      scales: {
        x: {
          type: 'linear', position: 'top', min: 0, max: maxCyl,
          title: { display: true, text: 'Track number', color: '#5a5d7a', font: { family: 'DM Mono, monospace', size: 11 } },
          grid: { color: 'rgba(38,40,64,0.7)' },
          ticks: { color: '#5a5d7a', font: { family: 'DM Mono, monospace', size: 10 } },
        },
        y: {
          type: 'linear', reverse: true,
          title: { display: true, text: 'Step', color: '#5a5d7a', font: { family: 'DM Mono, monospace', size: 11 } },
          grid: { color: 'rgba(38,40,64,0.7)' },
          ticks: { color: '#5a5d7a', stepSize: 1, font: { family: 'DM Mono, monospace', size: 10 } },
        }
      }
    }
  });
}

/* ══════════════════════════════════════════════
   CALCULATION TABLE
══════════════════════════════════════════════ */
function renderTable(seq) {
  const wrap = document.getElementById('calc-table-container');
  if (!wrap) return;
  wrap.classList.remove('hidden');

  if (seq.length < 2) {
    wrap.innerHTML = '<p style="color:var(--muted);text-align:center;font-family:var(--mono);font-size:12px;">Not enough data.</p>';
    return;
  }

  let rows = '';
  let total = 0;
  const dists = [];

  for (let i = 0; i < seq.length - 1; i++) {
    const from = seq[i], to = seq[i + 1];
    const d = Math.abs(from - to);
    total += d;
    dists.push(d);
    rows += `
      <tr>
        <td class="step-num">${i + 1}</td>
        <td class="path">${from} &rarr; ${to}</td>
        <td class="calc">| ${from} - ${to} |</td>
        <td class="dist">${d}</td>
      </tr>`;
  }

  wrap.innerHTML = `
    <div class="chart-header" style="margin-bottom:1rem;">
      <span class="mono chart-title">Step-by-step calculation</span>
    </div>
    <div style="overflow-x:auto;">
      <table class="calc-table">
        <thead>
          <tr>
            <th>Step</th>
            <th>Path</th>
            <th>Calculation</th>
            <th class="right">Distance</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
          <tr class="total-row">
            <td colspan="2" class="total-label">Total seek time</td>
            <td class="total-sum">${dists.join(' + ')}</td>
            <td class="total-val">${total}</td>
          </tr>
        </tbody>
      </table>
    </div>`;
}
