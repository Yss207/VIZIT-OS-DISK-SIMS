/* ═══════════════════════════════════════════════
   setpiece.js  —  v8
═══════════════════════════════════════════════ */

/* ── NAV ── */
const SECTIONS = [
  { id:'s0',label:'Start'},{id:'s1',label:'The Disk'},
  { id:'s2',label:'Problem'},{id:'s3',label:'Scheduling'},
  { id:'s4',label:'Key Terms'},{id:'s5',label:'Algorithms'},
  { id:'s6',label:'Scoreboard'},{id:'s7',label:'Try It'},
];
const LEFT_GROUPS = [
  {label:'Foundations',ids:['s0','s1']},{label:'Scheduling',ids:['s2','s3']},
  {label:'Algorithms',ids:['s4','s5']},{label:'Wrap-up',ids:['s6','s7']},
];
const TOP_ITEMS = [
  {label:'FOUNDATIONS',ids:['s0','s1'],num:'1'},
  {label:'SCHEDULING', ids:['s2','s3'],num:'2'},
  {label:'ALGORITHMS', ids:['s4','s5'],num:'3'},
  {label:'SIMULATOR',  ids:['s6','s7'],num:null},
];

function buildNav(){buildLeftNav();buildTopNav();}
function buildLeftNav(){
  const nav=document.getElementById('section-nav');if(!nav)return;nav.innerHTML='';
  LEFT_GROUPS.forEach(g=>{
    const gEl=document.createElement('div');gEl.className='nav-group';
    const gl=document.createElement('div');gl.className='nav-group-label';gl.textContent=g.label;gEl.appendChild(gl);
    g.ids.forEach(sid=>{
      const sec=SECTIONS.find(s=>s.id===sid);if(!sec)return;
      const i=SECTIONS.indexOf(sec);
      const item=document.createElement('div');item.className='nav-item';item.id='nav-item-'+i;
      item.onclick=()=>document.getElementById(sid)?.scrollIntoView({behavior:'smooth'});
      item.innerHTML=`<div class="nav-dot-wrap"><div class="nav-dot" id="ndot-${i}"></div>${i<SECTIONS.length-1?`<div class="nav-connector" id="ncon-${i}"></div>`:''}</div><span class="nav-label">${sec.label}</span>`;
      gEl.appendChild(item);
    });
    nav.appendChild(gEl);
  });
}
function buildTopNav(){
  const nav=document.getElementById('top-nav');if(!nav)return;nav.innerHTML='';
  TOP_ITEMS.forEach((item,idx)=>{
    if(idx>0){const a=document.createElement('span');a.className='tnav-arrow';a.id='tarrow-'+idx;a.textContent='→';nav.appendChild(a);}
    const el=document.createElement('div');el.className='tnav-item';el.id='tnav-'+idx;
    el.onclick=()=>document.getElementById(item.ids[0])?.scrollIntoView({behavior:'smooth'});
    el.innerHTML=item.num
      ?`<div class="tnav-bubble" id="tbubble-${idx}">${item.num}</div><span class="tnav-label">${item.label}</span>`
      :`<div class="tnav-play" id="tbubble-${idx}"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg></div><span class="tnav-label">${item.label}</span>`;
    nav.appendChild(el);
  });
}
function updateNav(){
  const scrollY=window.scrollY+window.innerHeight*0.4;let active=0;
  SECTIONS.forEach((s,i)=>{const el=document.getElementById(s.id);if(el&&el.offsetTop<=scrollY)active=i;});
  SECTIONS.forEach((_,i)=>{
    const dot=document.getElementById('ndot-'+i),con=document.getElementById('ncon-'+i),item=document.getElementById('nav-item-'+i);
    if(!dot)return;
    dot.className='nav-dot'+(i===active?' active':i<active?' done':'');
    if(item)item.className='nav-item'+(i===active?' active-item':'');
    if(con) con.className='nav-connector'+(i<active?' filled':'');
  });
  TOP_ITEMS.forEach((item,idx)=>{
    const tEl=document.getElementById('tnav-'+idx);if(!tEl)return;
    const done=item.ids.every(sid=>SECTIONS.findIndex(s=>s.id===sid)<active);
    const act =item.ids.some(sid=>SECTIONS.findIndex(s=>s.id===sid)===active);
    tEl.className='tnav-item'+(act?' t-active':done?' t-done':'');
  });
}

/* ── REVEAL ── */
function initReveal(){
  const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in');});},{threshold:0.1});
  document.querySelectorAll('.r').forEach(el=>obs.observe(el));
}

/* ════════════════════════════════════════════════
   SEEK DISTANCE CALCULATOR  (S2)
   Live slider: drag target track, formula updates
════════════════════════════════════════════════ */
function initSeekCalc(){
  const slider=document.getElementById('seek-target-slider');
  if(!slider)return;
  const FROM=53;
  function update(){
    const to=parseInt(slider.value),dist=Math.abs(FROM-to);
    const toEl=document.getElementById('seek-to-val');
    const distEl=document.getElementById('seek-dist-val');
    const barEl=document.getElementById('seek-bar-live');
    const targEl=document.getElementById('seek-calc-target');
    const headEl=document.getElementById('seek-calc-head');
    if(toEl)   toEl.textContent=to;
    if(distEl) distEl.textContent=dist;
    if(barEl)  barEl.style.width=(dist/199*100).toFixed(1)+'%';
    /* axis dots */
    const fromPct=(6+FROM/199*88).toFixed(1)+'%';
    const toPct  =(6+to/199*88).toFixed(1)+'%';
    if(headEl) headEl.style.left=fromPct;
    if(targEl) targEl.style.left=toPct;
    /* connecting line */
    const lineEl=document.getElementById('seek-calc-line');
    if(lineEl){
      const fp=parseFloat(fromPct),tp=parseFloat(toPct);
      lineEl.style.left=Math.min(fp,tp)+'%';
      lineEl.style.width=Math.abs(fp-tp)+'%';
      lineEl.style.background=dist>80?'rgba(255,107,107,0.45)':'rgba(56,217,169,0.45)';
    }
  }
  slider.addEventListener('input',update);
  update();
}

/* ── DS BUBBLE ANIMATION (S3) ── */
function initDSAnim(){
  const wrap=document.getElementById('ds-anim');if(!wrap)return;
  const tracks=[14,37,65,98,122,183];
  const colors=['#8db4f5','#38d9a9','#ffd43b','#f07b3f','#b48aff','#ff6b6b'];
  let run=true,idx=0;
  function cycle(){
    if(!run)return;
    const b=document.createElement('div');b.className='ds-req-bubble';
    b.textContent='track '+tracks[idx%tracks.length];
    b.style.cssText=`left:4%;opacity:0;border-color:${colors[idx%colors.length]};color:${colors[idx%colors.length]}`;
    wrap.appendChild(b);idx++;
    setTimeout(()=>{b.style.opacity='1';setTimeout(()=>{b.style.left='78%';setTimeout(()=>{b.style.opacity='0';setTimeout(()=>b.remove(),400);},700);},60);},20);
    setTimeout(cycle,900);
  }
  const sec=document.getElementById('s3');
  if(sec){new IntersectionObserver(es=>{run=es[0].isIntersecting;if(run){idx=0;cycle();}},{threshold:0.1}).observe(sec);}
  else cycle();
}

/* ════════════════════════════════════════════════
   STARVATION DEMO  (inside SSTF card)
   Canvas shows track 14 never being reached as
   requests cluster near track 100
════════════════════════════════════════════════ */
function initStarvationDemo(){
  const canvas=document.getElementById('starvation-canvas');if(!canvas)return;
  const dpr=window.devicePixelRatio||1;
  let W,H,ctx,tick=0,headPos=50,queue=[],served=[],autoTimer=null;
  const STARVED=14;

  function resize(){
    W=canvas.parentElement.clientWidth;H=140;
    canvas.width=W*dpr;canvas.height=H*dpr;
    canvas.style.width=W+'px';canvas.style.height=H+'px';
    ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);draw();
  }
  function p(t){return 14+(t/199)*(W-28);}

  function reset(){
    if(autoTimer){clearInterval(autoTimer);autoTimer=null;}
    tick=0;headPos=50;served=[];
    queue=[{track:STARVED,age:0,served:false}];
    setInfo(`Track <span style="color:var(--red);font-weight:600;">14</span> enters the queue. Watch what happens as requests near track 100 keep flooding in.`);
    setBtnState('idle');draw();
  }

  function step(){
    if(tick>=16){end();return;}
    tick++;
    // flood a new nearby request every step
    const flood=Math.min(90+tick*5,175);
    queue.push({track:flood,age:0,served:false});
    // SSTF: pick nearest pending
    const pending=queue.filter(q=>!q.served);
    pending.sort((a,b)=>Math.abs(a.track-headPos)-Math.abs(b.track-headPos));
    const chosen=pending[0];
    chosen.served=true;
    served.push({from:headPos,to:chosen.track});
    headPos=chosen.track;
    queue.forEach(q=>{if(!q.served)q.age++;});
    const starvedQ=queue.find(q=>q.track===STARVED&&!q.served);
    if(starvedQ){
      setInfo(`Track <span style="color:var(--red);font-weight:600;">14</span> has been waiting <span style="color:var(--red);font-weight:600;">${starvedQ.age} cycles</span>. Nearby requests keep cutting the queue.`);
    }
    draw();if(tick>=16)end();
  }

  function end(){
    if(autoTimer){clearInterval(autoTimer);autoTimer=null;}
    setInfo(`<span style="color:var(--red);font-weight:700;">Track 14 was never served.</span> ${tick} requests processed, none of them track 14. This is starvation in action.`);
    setBtnState('done');
  }

  function setInfo(html){const el=document.getElementById('starve-info');if(el)el.innerHTML=html;}
  function setBtnState(state){
    const a=document.getElementById('starve-auto');
    const s=document.getElementById('starve-step');
    const r=document.getElementById('starve-reset');
    if(state==='idle'){
      if(a){a.textContent='▶ Auto';a.disabled=false;a.onclick=startAuto;}
      if(s){s.disabled=false;}if(r){r.disabled=true;}
    }else if(state==='running'){
      if(a){a.textContent='⏸ Pause';a.disabled=false;a.onclick=pause;}
      if(s){s.disabled=true;}if(r){r.disabled=false;}
    }else if(state==='paused'){
      if(a){a.textContent='▶ Resume';a.disabled=false;a.onclick=startAuto;}
      if(s){s.disabled=false;}if(r){r.disabled=false;}
    }else if(state==='done'){
      if(a){a.textContent='▶ Auto';a.disabled=true;}
      if(s){s.disabled=true;}if(r){r.disabled=false;}
    }
  }
  function startAuto(){
    setBtnState('running');
    autoTimer=setInterval(()=>{if(tick>=16){clearInterval(autoTimer);autoTimer=null;end();}else{step();}},650);
  }
  function pause(){clearInterval(autoTimer);autoTimer=null;setBtnState('paused');}

  function draw(){
    if(!ctx)return;
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#0f1018';ctx.fillRect(0,0,W,H);
    // axis
    ctx.strokeStyle='#262840';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(14,H-26);ctx.lineTo(W-14,H-26);ctx.stroke();
    ctx.font='9px DM Mono,monospace';ctx.fillStyle='#5a5d7a';ctx.textAlign='center';
    ctx.fillText('0',14,H-14);ctx.fillText('199',W-14,H-14);
    // served trail
    served.forEach((s,i)=>{
      const a=0.08+(i/Math.max(served.length,1))*0.3;
      ctx.strokeStyle=`rgba(255,212,59,${a})`;ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(p(s.from),H-26);ctx.lineTo(p(s.to),H-26);ctx.stroke();
    });
    // pending requests
    queue.filter(q=>!q.served).forEach(q=>{
      const x=p(q.track),isS=q.track===STARVED;
      if(isS){ctx.shadowColor='#ff6b6b';ctx.shadowBlur=6+Math.min(q.age,8)*2;}
      ctx.fillStyle=isS?'#ff6b6b':'#ffd43b';
      ctx.beginPath();ctx.arc(x,H-26,isS?7:4,0,Math.PI*2);ctx.fill();
      ctx.shadowBlur=0;
      ctx.font=(isS?'bold ':'')+'9px DM Mono,monospace';
      ctx.fillStyle=isS?'#ff6b6b':'#a89060';
      ctx.textAlign='center';
      ctx.fillText(q.track,x,H-38);
    });
    // head
    const hx=p(headPos);
    ctx.strokeStyle='#f07b3f';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(hx,8);ctx.lineTo(hx,H-26);ctx.stroke();
    ctx.shadowColor='#f07b3f';ctx.shadowBlur=10;
    ctx.fillStyle='#f07b3f';ctx.beginPath();ctx.arc(hx,H-26,5,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;
    ctx.font='9px DM Mono,monospace';ctx.fillStyle='#f07b3f';ctx.textAlign='center';
    ctx.fillText('HEAD',hx,18);
    // cycle
    ctx.textAlign='right';ctx.fillStyle='#5a5d7a';
    ctx.fillText('cycle '+tick+'/16',W-4,18);
  }

  // wire step button
  const stepBtn=document.getElementById('starve-step');
  const resetBtn=document.getElementById('starve-reset');
  if(stepBtn) stepBtn.onclick=step;
  if(resetBtn) resetBtn.onclick=reset;

  window.addEventListener('resize',resize);
  reset();setTimeout(resize,80);
}

/* ════════════════════════════════════════════════
   ALGO CHARTS — step-synced with Play button
   Chart adds one point per Play press
════════════════════════════════════════════════ */
const ALGO_DATA={
  fcfs:{seq:[53,98,183,37,122,14,124,65,67],   color:'#ff6b6b'},
  sstf:{seq:[53,65,67,98,122,124,183,37,14],   color:'#ffd43b'},
  scan:{seq:[53,65,67,98,122,124,183,199,37,14],color:'#8db4f5'},
  look:{seq:[53,65,67,98,122,124,183,37,14],   color:'#38d9a9'},
};
const ALGO_REQS=[98,183,37,122,14,124,65,67];
const DISK_MAX=199;
function pct(t){return 6+(t/DISK_MAX)*88;}
const chartInstances={};

function buildAlgoChart(key){
  const canvas=document.getElementById('chart-'+key);
  if(!canvas||!window.Chart)return;
  const d=ALGO_DATA[key];
  const chart=new Chart(canvas.getContext('2d'),{
    type:'line',
    data:{
      labels:['Start'],
      datasets:[{
        data:[d.seq[0]],
        borderColor:d.color,backgroundColor:d.color+'18',
        pointBackgroundColor:['#ffffff'],pointBorderColor:[d.color],pointRadius:[6],
        pointBorderWidth:2,tension:0,fill:false,borderWidth:2,
      }]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      animation:{duration:350,easing:'easeInOutQuart'},
      plugins:{
        legend:{display:false},
        tooltip:{
          callbacks:{label:c=>'Track '+c.parsed.y+(c.dataIndex===0?' (start)':'')},
          backgroundColor:'#11121a',borderColor:'#262840',borderWidth:1,
          titleColor:'#8a8db0',bodyColor:d.color,
          titleFont:{family:'DM Mono,monospace',size:10},bodyFont:{family:'DM Mono,monospace',size:11},
        }
      },
      scales:{
        y:{min:0,max:199,
          title:{display:true,text:'Track',color:'#5a5d7a',font:{family:'DM Mono',size:10}},
          grid:{color:'rgba(38,40,64,0.6)'},ticks:{color:'#5a5d7a',font:{family:'DM Mono',size:10},stepSize:50}},
        x:{grid:{color:'rgba(38,40,64,0.4)'},ticks:{color:'#5a5d7a',font:{family:'DM Mono',size:10},autoSkip:true,maxRotation:0}},
      }
    }
  });
  chartInstances[key]=chart;
}

function addChartPoint(key,stepIdx){
  const chart=chartInstances[key];if(!chart)return;
  const d=ALGO_DATA[key];if(stepIdx>=d.seq.length)return;
  const ds=chart.data.datasets[0];
  chart.data.labels.push('Step '+stepIdx);
  ds.data.push(d.seq[stepIdx]);
  ds.pointBackgroundColor.push(d.color);
  ds.pointBorderColor.push('transparent');
  ds.pointRadius.push(4);
  chart.update();
}

function resetChart(key){
  const chart=chartInstances[key];if(!chart)return;
  const d=ALGO_DATA[key],ds=chart.data.datasets[0];
  chart.data.labels=['Start'];
  ds.data=[d.seq[0]];
  ds.pointBackgroundColor=['#ffffff'];ds.pointBorderColor=[d.color];ds.pointRadius=[6];
  chart.update();
}

function buildAlgoAxis(key){
  const reqWrap=document.getElementById('axis-'+key+'-reqs');if(!reqWrap)return;
  reqWrap.innerHTML='';
  ALGO_REQS.forEach(t=>{
    const d=document.createElement('div');d.className='axis-req';
    d.id='axis-'+key+'-req-'+t;d.style.left=pct(t)+'%';reqWrap.appendChild(d);
  });
  const head=document.getElementById('head-'+key),lbl=document.getElementById('lbl-'+key);
  if(head)head.style.left=pct(53)+'%';if(lbl)lbl.textContent='53';
}

function initAlgoPlayback(key){
  const d=ALGO_DATA[key];let step=0,total=0;

  window['play_'+key]=function(){
    if(step>=d.seq.length-1){const nb=document.getElementById('nextbtn-'+key);if(nb)nb.disabled=true;return;}
    const from=d.seq[step],to=d.seq[step+1],dist=Math.abs(to-from);
    total+=dist;step++;
    const head=document.getElementById('head-'+key),lbl=document.getElementById('lbl-'+key);
    if(head)head.style.left=pct(to)+'%';if(lbl)lbl.textContent=to;
    addChartPoint(key,step);
    if(typeof window.updateTopViewTrack==='function')window.updateTopViewTrack(to);
    const dot=document.getElementById('axis-'+key+'-req-'+to);if(dot)dot.classList.add('visited');
    const log=document.getElementById('log-'+key);
    if(log){
      const isEdge=(to===0||to===199)&&!ALGO_REQS.includes(to);
      const e=document.createElement('div');e.className='fadeup';
      e.style.cssText='font-family:var(--mono);font-size:11px;line-height:1.9;';
      e.innerHTML=`<span style="color:var(--muted)">Step ${step}:</span> <span style="color:var(--text)">${from} to ${to}</span>${isEdge?' <span style="color:var(--muted);font-size:9px;">(disk edge)</span>':''} <span style="color:${d.color}">+${dist}</span>`;
      log.appendChild(e);log.scrollTop=log.scrollHeight;
    }
    const sEl=document.getElementById('step-'+key),tEl=document.getElementById('total-'+key);
    if(sEl)sEl.textContent=step+' / '+(d.seq.length-1);
    if(tEl){tEl.textContent=total;tEl.style.color=d.color;}
    if(step>=d.seq.length-1){
      const nb=document.getElementById('nextbtn-'+key);if(nb)nb.disabled=true;
      if(log){const done=document.createElement('div');done.style.cssText='font-family:var(--mono);font-size:11px;line-height:1.9;';
        done.innerHTML=`<span style="color:${d.color};font-weight:500;">Total: ${total} tracks</span>`;
        log.appendChild(done);log.scrollTop=log.scrollHeight;}
    }
  };

  window['reset_'+key]=function(){
    step=0;total=0;
    const head=document.getElementById('head-'+key),lbl=document.getElementById('lbl-'+key);
    const nb=document.getElementById('nextbtn-'+key),log=document.getElementById('log-'+key);
    const sEl=document.getElementById('step-'+key),tEl=document.getElementById('total-'+key);
    if(head)head.style.left=pct(53)+'%';if(lbl)lbl.textContent='53';
    if(nb)nb.disabled=false;
    if(log)log.innerHTML='<span style="color:var(--muted)">Press Play to step through.</span>';
    if(sEl)sEl.textContent='0 / '+(d.seq.length-1);
    if(tEl){tEl.textContent='0';tEl.style.color='var(--orange)';}
    ALGO_REQS.forEach(t=>{const dot=document.getElementById('axis-'+key+'-req-'+t);if(dot)dot.classList.remove('visited');});
    resetChart(key);
    if(typeof window.updateTopViewTrack==='function')window.updateTopViewTrack(53);
  };
}

/* ── SCOREBOARD ── */
const SCORES=[{name:'FCFS',val:640,color:'#ff6b6b'},{name:'SSTF',val:236,color:'#ffd43b'},{name:'SCAN',val:187,color:'#8db4f5'},{name:'LOOK',val:153,color:'#38d9a9'}];
const SCORE_MAX=640;
function buildScoreboard(){
  const el=document.getElementById('scoreboard');if(!el)return;el.innerHTML='';
  SCORES.forEach(s=>{
    const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:70px 1fr 55px;gap:12px;align-items:center;';
    row.innerHTML=`<span class="mono" style="font-size:12px;font-weight:500;color:${s.color}">${s.name}</span><div class="score-bar-bg"><div class="score-bar-fill" id="sbar-${s.name}" style="background:${s.color};"></div></div><span class="mono" style="font-size:12px;color:${s.color};text-align:right">${s.val}</span>`;
    el.appendChild(row);
  });
  const obs=new IntersectionObserver(es=>{
    es.forEach(e=>{if(!e.isIntersecting)return;
      SCORES.forEach((s,i)=>{const bar=document.getElementById('sbar-'+s.name);if(bar)setTimeout(()=>{bar.style.width=(s.val/SCORE_MAX*100).toFixed(1)+'%';},i*80);});
      obs.disconnect();
    });
  },{threshold:0.3});
  obs.observe(el);
}

/* ── BOOT ── */
document.addEventListener('DOMContentLoaded',()=>{
  buildNav();initReveal();buildScoreboard();initDSAnim();initSeekCalc();initStarvationDemo();
  function initAlgos(){
    ['fcfs','sstf','scan','look'].forEach(k=>{buildAlgoAxis(k);buildAlgoChart(k);initAlgoPlayback(k);});
  }
  if(window.Chart)initAlgos();
  else{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';s.onload=initAlgos;document.head.appendChild(s);}
  window.addEventListener('scroll',updateNav,{passive:true});updateNav();
});
