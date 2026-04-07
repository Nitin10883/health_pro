
const STORE = 'hp_v4';

// ── DATA STORE ──
function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) || seed(); }
  catch(e) { return seed(); }
}

function seed() {
  return {
    settings: { name:'', age:25, height:170, weight:76, gender:'Male', goalWeight:70, calGoal:2000, stepsGoal:10000, waterGoal:8, sleepGoal:8, onboarded:false, seeded:false },
    entries: []
  };
}

function save(data) { localStorage.setItem(STORE, JSON.stringify(data)); }

function addEntry(e) {
  const data = load();
  // BUG FIX: was Date.now() + Math.random() → float IDs caused potential === comparison failures
  // Using pure integer: timestamp * 10000 + random int for uniqueness
  e.id = Date.now() * 10000 + Math.floor(Math.random() * 10000);
  e.date = e.date || today();
  e.time = e.time || new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
  data.entries.push(e);
  save(data);
  return e;
}

function deleteEntry(id) {
  const data = load();
  data.entries = data.entries.filter(e => e.id !== +id);
  save(data); refreshAll(); toast('🗑️','Entry deleted');
}

function today() { return new Date().toISOString().split('T')[0]; }
function fmtD(d) { return new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}); }

function byDate(type, date) {
  return load().entries.filter(e => e.type===type && e.date===date);
}
function byType(type) {
  return load().entries.filter(e => e.type===type).sort((a,b) => b.id-a.id);
}

// ── SEED RANDOM DATA ──
function seedRandomData() {
  const data = load();
  // BUG FIX: was checking entries.length > 0 — re-seeded if user deleted all entries.
  // Now uses a persistent 'seeded' flag in settings.
  if (data.settings.seeded) return;

  const entries = [];
  let id = Date.now() - 1000000;
  const meals = {
    Breakfast: [
      {name:'Oatmeal with Berries', cal:320, p:12, c:54, f:6},
      {name:'Egg & Toast', cal:380, p:22, c:30, f:16},
      {name:'Greek Yogurt & Granola', cal:290, p:18, c:38, f:7},
      {name:'Smoothie Bowl', cal:340, p:14, c:58, f:8},
      {name:'Avocado Toast', cal:410, p:16, c:40, f:20},
    ],
    Lunch: [
      {name:'Grilled Chicken Salad', cal:450, p:38, c:22, f:18},
      {name:'Whole Wheat Wrap', cal:520, p:28, c:55, f:16},
      {name:'Brown Rice Bowl', cal:580, p:32, c:70, f:14},
      {name:'Lentil Soup & Bread', cal:420, p:20, c:60, f:8},
      {name:'Tuna Sandwich', cal:480, p:35, c:42, f:14},
    ],
    Dinner: [
      {name:'Grilled Salmon & Veggies', cal:560, p:45, c:28, f:22},
      {name:'Chicken Stir Fry', cal:620, p:40, c:62, f:18},
      {name:'Pasta Bolognese', cal:680, p:30, c:80, f:20},
      {name:'Paneer Curry & Rice', cal:700, p:28, c:75, f:25},
      {name:'Baked Chicken Breast', cal:510, p:48, c:20, f:15},
    ],
    Snack: [
      {name:'Apple & Peanut Butter', cal:220, p:6, c:28, f:10},
      {name:'Protein Bar', cal:180, p:20, c:18, f:6},
      {name:'Mixed Nuts', cal:160, p:5, c:8, f:14},
      {name:'Banana', cal:100, p:1, c:26, f:0},
    ]
  };
  const workouts = [
    {name:'Morning Run', woType:'Cardio', duration:35, calories:320, steps:5200, intensity:'Moderate'},
    {name:'HIIT Training', woType:'Cardio', duration:25, calories:380, steps:3200, intensity:'High'},
    {name:'Gym Session', woType:'Strength', duration:55, calories:290, steps:2000, intensity:'High'},
    {name:'Yoga Flow', woType:'Yoga', duration:45, calories:180, steps:1000, intensity:'Light'},
    {name:'Cycling', woType:'Cardio', duration:40, calories:350, steps:0, intensity:'Moderate'},
    {name:'Push & Pull Day', woType:'Strength', duration:60, calories:310, steps:1500, intensity:'High'},
    {name:'Evening Walk', woType:'Cardio', duration:30, calories:150, steps:4000, intensity:'Light'},
    {name:'Swimming', woType:'Cardio', duration:45, calories:400, steps:0, intensity:'Moderate'},
    {name:'Leg Day', woType:'Strength', duration:50, calories:280, steps:1200, intensity:'High'},
    {name:'Pilates', woType:'Yoga', duration:40, calories:200, steps:800, intensity:'Light'},
  ];
  const sleepData = [
    {bed:'22:30', wake:'06:30', hrs:8.0, quality:'😴 Excellent'},
    {bed:'23:00', wake:'06:45', hrs:7.75, quality:'😊 Good'},
    {bed:'22:00', wake:'06:00', hrs:8.0, quality:'😴 Excellent'},
    {bed:'23:30', wake:'07:00', hrs:7.5, quality:'😊 Good'},
    {bed:'00:00', wake:'07:30', hrs:7.5, quality:'😐 Fair'},
    {bed:'22:30', wake:'06:15', hrs:7.75, quality:'😴 Excellent'},
    {bed:'23:15', wake:'07:00', hrs:7.75, quality:'😊 Good'},
    {bed:'22:00', wake:'05:45', hrs:7.75, quality:'😴 Excellent'},
    {bed:'23:45', wake:'07:15', hrs:7.5, quality:'😐 Fair'},
    {bed:'22:30', wake:'06:30', hrs:8.0, quality:'😴 Excellent'},
    {bed:'23:00', wake:'06:30', hrs:7.5, quality:'😊 Good'},
    {bed:'01:00', wake:'08:00', hrs:7.0, quality:'😐 Fair'},
    {bed:'22:15', wake:'06:00', hrs:7.75, quality:'😊 Good'},
    {bed:'22:45', wake:'06:30', hrs:7.75, quality:'😴 Excellent'},
  ];

  let weightVal = 76.2;

  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().split('T')[0];
    const skipDay = (i === 6 || i === 3); // rest days

    // Meals (every day)
    const mealTypes = ['Breakfast','Lunch','Dinner'];
    if (Math.random() > 0.3) mealTypes.push('Snack');
    const mealTimes = ['07:45 AM','01:00 PM','07:30 PM','04:30 PM'];
    mealTypes.forEach((mt, idx) => {
      const pool = meals[mt];
      const m = pool[Math.floor(Math.random() * pool.length)];
      entries.push({ id: id++, type:'meal', date:ds, time:mealTimes[idx],
        name:m.name, mealType:mt, calories:m.cal, protein:m.p, carbs:m.c, fat:m.f });
    });

    // Workout (not rest days)
    if (!skipDay) {
      const wo = workouts[Math.floor(Math.random() * workouts.length)];
      entries.push({ id: id++, type:'workout', date:ds, time:'08:00 AM',
        name:wo.name, woType:wo.woType, duration:wo.duration, calories:wo.calories,
        steps:wo.steps, intensity:wo.intensity });
    }

    // Water
    const glasses = 6 + Math.floor(Math.random() * 4);
    entries.push({ id: id++, type:'water', date:ds, time:'09:00 PM', glasses });

    // Sleep (log as next morning)
    const sl = sleepData[i % sleepData.length];
    entries.push({ id: id++, type:'sleep', date:ds, time:'07:00 AM',
      bedtime:sl.bed, wakeup:sl.wake, hours:sl.hrs, quality:sl.quality });

    // Weight every 2 days
    if (i % 2 === 0) {
      weightVal = +(weightVal - (Math.random() * 0.3 - 0.1)).toFixed(1);
      entries.push({ id: id++, type:'weight', date:ds, time:'07:30 AM', weight:weightVal });
    }

    // Vitals every 3 days
    if (i % 3 === 0) {
      entries.push({ id: id++, type:'vitals', date:ds, time:'08:00 AM',
        hr: 68 + Math.floor(Math.random()*12),
        bpS: 115 + Math.floor(Math.random()*12),
        bpD: 74 + Math.floor(Math.random()*8),
        temp: (36.4 + Math.random()*0.6).toFixed(1) });
    }
  }

  data.entries = entries;
  data.settings.seeded = true;  // BUG FIX: persist flag so re-seeding doesn't happen after entry deletion
  save(data);
}

// ── CHARTS ──
let charts = {};
let chartView = 'week';
let calOff = 0;
let waterTemp = 0;

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  // BUG FIX: Auth guard — redirect to login if not authenticated
  // Checks session (set by login.js or signup.js) OR persisted onboarded data
  const stored = (() => { try { return JSON.parse(localStorage.getItem('hp_v4')); } catch(e) { return null; } })();
  const hasSession = sessionStorage.getItem('hp_auth') === '1';
  const isOnboarded = stored && stored.settings && stored.settings.onboarded;
  if (!hasSession && !isOnboarded) {
    window.location.href = 'login.html';
    return;
  }

  const h = new Date().getHours();
  document.getElementById('greeting').textContent = h<12?'morning':h<17?'afternoon':'evening';
  document.getElementById('dashDate').textContent = new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
  document.getElementById('sleepDate').value = today();
  document.getElementById('weightDate').value = today();

  // BUG FIX: Don't close the onboarding modal when clicking outside — user must complete it
  document.querySelectorAll('.modal-overlay').forEach(o => {
    o.addEventListener('click', e => {
      if(e.target===o && o.id !== 'onboardingModal') closeAllModals();
    });
  });

  seedRandomData();
  loadSettings();
  renderWaterCups();
  refreshAll();
  renderCalendar();

  // Show onboarding if not done
  const d = load();
  if (!d.settings.onboarded) {
    setTimeout(() => openOnboarding(), 600);
  }
});

function refreshAll() {
  renderSidebar(); renderMetrics(); renderGoals();
  renderActivityChart(); renderMacroChart(); renderFeed();
  renderNutritionTab(); renderWorkoutsTab(); renderSleepTab();
  renderVitalsTab(); renderHistoryTab(); renderAnalyticsTab();
}

// ── SIDEBAR ──
function renderSidebar() {
  const { settings } = load();
  const first = (settings.name||'Alex').split(' ')[0];
  document.getElementById('greetName').textContent = first;
  document.getElementById('dashUserName').textContent = first;
  document.getElementById('sidebarAvatar').textContent = first[0].toUpperCase();
}

// ── TABS ──
function switchTab(name, el) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  document.getElementById('tab-'+name).classList.add('active');
  if(el) el.classList.add('active');
  if(name==='calendar') renderCalendar();
  if(name==='settings') loadSettings();
}

// ── METRICS ──
function renderMetrics() {
  const { settings } = load(); const td = today();
  const workouts = byDate('workout',td);
  const water = byDate('water',td);
  const sleep = byDate('sleep',td);

  const cals = workouts.reduce((s,e)=>s+(+e.calories||0),0);
  const steps = workouts.reduce((s,e)=>s+(+e.steps||0),0);
  const glasses = water.reduce((s,e)=>s+(+e.glasses||0),0);
  const hrs = sleep.length ? +sleep[sleep.length-1].hours : 0;

  animCount(document.getElementById('calVal'), cals);
  animCount(document.getElementById('stepsVal'), steps);
  document.getElementById('waterVal').textContent = (glasses*0.25).toFixed(1)+'L';
  document.getElementById('sleepVal').textContent = hrs+'h';

  const cp = Math.min(100,(cals/(settings.calGoal||2000))*100);
  const sp = Math.min(100,(steps/(settings.stepsGoal||10000))*100);
  const wp = Math.min(100,(glasses/(settings.waterGoal||8))*100);
  const lp = Math.min(100,(hrs/(settings.sleepGoal||8))*100);

  setTimeout(() => {
    document.getElementById('calBar').style.width = cp+'%';
    document.getElementById('stepsBar').style.width = sp+'%';
    document.getElementById('waterBar').style.width = wp+'%';
    document.getElementById('sleepBar').style.width = lp+'%';
  }, 150);

  setTrend('calTrend',cp); setTrend('stepsTrend',sp); setTrend('waterTrend',wp); setTrend('sleepTrend',lp);

  const meals = byDate('meal',td);
  const tp=meals.reduce((s,e)=>s+(+e.protein||0),0), tc=meals.reduce((s,e)=>s+(+e.carbs||0),0), tf=meals.reduce((s,e)=>s+(+e.fat||0),0);
  const tk=meals.reduce((s,e)=>s+(+e.calories||0),0);
  document.getElementById('totalKcal').textContent = tk.toLocaleString();
  document.getElementById('lgProtein').textContent = tp+'g';
  document.getElementById('lgCarbs').textContent = tc+'g';
  document.getElementById('lgFat').textContent = tf+'g';
}

function setTrend(id, pct) {
  const el = document.getElementById(id);
  if(pct>=75){el.textContent='↑ '+Math.round(pct)+'%';el.className='metric-trend trend-up';}
  else if(pct>=30){el.textContent='→ '+Math.round(pct)+'%';el.className='metric-trend trend-flat';}
  else{el.textContent='↓ '+Math.round(pct)+'%';el.className='metric-trend trend-down';}
}

// ── GOALS ──
function renderGoals() {
  const { settings } = load(); const td = today();
  const workouts = byDate('workout',td);
  const water = byDate('water',td);
  const sleep = byDate('sleep',td);

  const cals = workouts.reduce((s,e)=>s+(+e.calories||0),0);
  const steps = workouts.reduce((s,e)=>s+(+e.steps||0),0);
  const glasses = water.reduce((s,e)=>s+(+e.glasses||0),0);
  const hrs = sleep.length ? +sleep[sleep.length-1].hours : 0;

  const goals = [
    {icon:'🔥',name:`Burn ${settings.calGoal||2000} cal`,pct:Math.min(100,(cals/(settings.calGoal||2000))*100),color:'#ffb347'},
    {icon:'🥾',name:`${(settings.stepsGoal||10000).toLocaleString()} Steps`,pct:Math.min(100,(steps/(settings.stepsGoal||10000))*100),color:'#4f7ef8'},
    {icon:'💧',name:`${settings.waterGoal||8} Glasses`,pct:Math.min(100,(glasses/(settings.waterGoal||8))*100),color:'#00c896'},
    {icon:'😴',name:`${settings.sleepGoal||8}h Sleep`,pct:Math.min(100,(hrs/(settings.sleepGoal||8))*100),color:'#9b59b6'},
  ];
  const done = goals.filter(g=>g.pct>=100).length;
  document.getElementById('goalsDoneText').textContent = done+' of '+goals.length;

  const gl = document.getElementById('goalsList'); gl.innerHTML='';
  goals.forEach(({icon,name,pct,color}) => {
    const d = document.createElement('div'); d.className='goal-item';
    d.innerHTML=`<div class="goal-icon">${pct>=100?'✅':icon}</div><div style="flex:1"><div class="goal-name">${name}</div><div class="goal-progress-bar"><div class="goal-progress-fill" style="width:0%;background:${color}" data-w="${pct.toFixed(0)}"></div></div><div class="goal-pct">${pct.toFixed(0)}% complete</div></div>`;
    gl.appendChild(d);
    setTimeout(()=>d.querySelector('.goal-progress-fill').style.width=pct.toFixed(0)+'%',100);
  });
}

// ── CHARTS ──
function switchChartView(btn, view) {
  chartView=view;
  document.querySelectorAll('.pill-tabs .pill').forEach(p=>p.classList.remove('active'));
  btn.classList.add('active');
  renderActivityChart();
}

function renderActivityChart() {
  const days = chartView==='week' ? 7 : 30;
  const labels=[], vals=[];
  for(let i=days-1;i>=0;i--) {
    const d=new Date(); d.setDate(d.getDate()-i);
    const ds=d.toISOString().split('T')[0];
    labels.push(days===7 ? d.toLocaleDateString('en-US',{weekday:'short'}) : fmtD(ds));
    const wo=load().entries.filter(e=>e.type==='workout'&&e.date===ds);
    vals.push(wo.reduce((s,e)=>s+(+e.calories||0),0));
  }
  const ctx=document.getElementById('activityChart').getContext('2d');
  if(charts.activity) charts.activity.destroy();
  charts.activity = new Chart(ctx,{
    type:'bar',
    data:{labels, datasets:[{data:vals, backgroundColor:vals.map((v,i)=>i===vals.length-1?'#4f7ef8':'rgba(79,126,248,.5)'), borderRadius:8, borderSkipped:false}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{display:false},ticks:{color:'#9499b7',font:{family:'DM Sans',size:11}}},y:{grid:{color:'rgba(190,195,207,.3)'},ticks:{color:'#9499b7',font:{size:11}},beginAtZero:true}}}
  });
}

function renderMacroChart() {
  const meals=byDate('meal',today());
  const p=meals.reduce((s,e)=>s+(+e.protein||0),0);
  const c=meals.reduce((s,e)=>s+(+e.carbs||0),0);
  const f=meals.reduce((s,e)=>s+(+e.fat||0),0);
  const ctx=document.getElementById('macroChart').getContext('2d');
  if(charts.macro) charts.macro.destroy();
  charts.macro = new Chart(ctx,{
    type:'doughnut',
    data:{labels:['Protein','Carbs','Fat'],datasets:[{data:[p||1,c||1,f||1],backgroundColor:['#4f7ef8','#ffb347','#00c896'],borderWidth:0,hoverOffset:6}]},
    options:{responsive:false,cutout:'72%',plugins:{legend:{display:false}}}
  });
}

// ── FEED ──
function renderFeed() {
  const all=[...load().entries].sort((a,b)=>b.id-a.id).slice(0,14);
  const af=document.getElementById('activityFeed');
  if(!all.length){af.innerHTML='<div class="empty-state"><div class="es-icon">📭</div><p>No activity yet. Start logging!</p></div>';return;}
  const icons={meal:'🥗',workout:'🏋️',water:'💧',sleep:'😴',weight:'⚖️',vitals:'💓'};
  af.innerHTML=all.map(e=>{
    const lbl=e.type==='meal'?`${e.mealType}: ${e.name} — ${e.calories||0} kcal`
      :e.type==='workout'?`${e.name} — ${e.duration||0} min, ${e.calories||0} cal`
      :e.type==='water'?`Water — ${e.glasses} glasses (${(e.glasses*0.25).toFixed(1)}L)`
      :e.type==='sleep'?`Sleep — ${e.hours}h (${e.quality})`
      :e.type==='weight'?`Weight: ${e.weight} kg`
      :`Vitals: HR ${e.hr||'—'} BPM`;
    return `<div class="activity-item"><div class="activity-dot">${icons[e.type]||'📌'}</div><div><div class="activity-title">${lbl}</div><div class="activity-time">${fmtD(e.date)} · ${e.time}</div></div></div>`;
  }).join('');
}

function clearFeed() {
  document.getElementById('activityFeed').innerHTML='<div class="empty-state"><div class="es-icon">📭</div><p>Feed cleared.</p></div>';
}

// ── NUTRITION TAB ──
function renderNutritionTab() {
  const meals=byDate('meal',today()); const {settings}=load();
  const tk=meals.reduce((s,e)=>s+(+e.calories||0),0);
  const tp=meals.reduce((s,e)=>s+(+e.protein||0),0);
  const tc=meals.reduce((s,e)=>s+(+e.carbs||0),0);
  const tf=meals.reduce((s,e)=>s+(+e.fat||0),0);
  document.getElementById('nutKcal').textContent=tk;
  document.getElementById('nutProtein').textContent=tp+'g';
  document.getElementById('nutCarbs').textContent=tc+'g';
  document.getElementById('nutFat').textContent=tf+'g';
  const cg=settings.calGoal||2000;
  setTimeout(()=>{
    document.getElementById('nutKcalBar').style.width=Math.min(100,tk/cg*100)+'%';
    document.getElementById('nutProteinBar').style.width=Math.min(100,tp/150*100)+'%';
    document.getElementById('nutCarbsBar').style.width=Math.min(100,tc/250*100)+'%';
    document.getElementById('nutFatBar').style.width=Math.min(100,tf/65*100)+'%';
  },200);

  const tbody=document.getElementById('mealsTableBody');
  if(!meals.length){tbody.innerHTML='<tr><td colspan="8"><div class="empty-state"><div class="es-icon">🥗</div><p>No meals logged today</p></div></td></tr>';return;}
  tbody.innerHTML=meals.map(e=>`<tr><td>${e.time}</td><td><strong>${e.name}</strong></td><td>${e.mealType}</td><td><span class="badge-pill badge-orange">${e.calories||0}</span></td><td>${e.protein||0}g</td><td>${e.carbs||0}g</td><td>${e.fat||0}g</td><td><button class="del-btn" onclick="deleteEntry(${e.id})">🗑</button></td></tr>`).join('');
}

// ── WORKOUTS TAB ──
function renderWorkoutsTab() {
  const td=today(); const wo=byDate('workout',td);
  document.getElementById('workoutTodayCount').textContent=wo.length+' session'+(wo.length!==1?'s':'')+' today';
  const list=document.getElementById('workoutList');
  if(!wo.length){list.innerHTML='<div class="empty-state"><div class="es-icon">🏋️</div><p>No workouts logged today. Log one to get started!</p></div>';return;}
  const cols={Cardio:'#ff6b6b',Strength:'#4f7ef8',Yoga:'#9b59b6',Sports:'#00c896',Other:'#ffb347'};
  const emojis={Cardio:'🏃',Strength:'🏋️',Yoga:'🧘',Sports:'⚽',Other:'💪'};
  list.innerHTML=wo.map(e=>`<div class="workout-item"><div class="workout-icon" style="background:${cols[e.woType]||'#4f7ef8'}20">${emojis[e.woType]||'💪'}</div><div><div class="workout-name">${e.name}</div><div class="workout-meta">${e.woType} · ${e.duration||0} min · ${e.intensity}${e.steps?` · ${(+e.steps).toLocaleString()} steps`:''}</div></div><div class="workout-cals">${e.calories||0} cal</div><button class="del-btn" onclick="deleteEntry(${e.id})">🗑</button></div>`).join('');
}

// ── SLEEP TAB ──
function renderSleepTab() {
  const all=byType('sleep'); const {settings}=load(); const goal=settings.sleepGoal||8;
  const last7=[];
  for(let i=6;i>=0;i--){
    const d=new Date(); d.setDate(d.getDate()-i);
    const ds=d.toISOString().split('T')[0];
    const e=all.find(x=>x.date===ds);
    last7.push({ds,day:d.toLocaleDateString('en-US',{weekday:'short'}),hours:e?+e.hours:0});
  }
  const withData=last7.filter(d=>d.hours>0);
  const avg=withData.length?(withData.reduce((s,d)=>s+d.hours,0)/withData.length).toFixed(1):'—';
  document.getElementById('avgSleepText').textContent=`Avg: ${avg}h / ${goal}h goal`;

  document.getElementById('sleepGrid').innerHTML=last7.map(({day,hours})=>{
    const pct=Math.min(100,(hours/10)*100);
    const col=hours>=goal?'#00c896':hours>=goal*.75?'#ffb347':'#ff6b6b';
    return `<div class="sleep-day"><div class="sleep-day-name">${day}</div><div class="sleep-bar-wrap"><div class="sleep-bar-inner" style="height:${pct}%;background:${col}"></div></div><div class="sleep-day-hrs">${hours||'—'}h</div></div>`;
  }).join('');

  const tbody=document.getElementById('sleepTableBody');
  if(!all.length){tbody.innerHTML='<tr><td colspan="6"><div class="empty-state"><div class="es-icon">😴</div><p>No sleep logged yet</p></div></td></tr>';return;}
  tbody.innerHTML=all.slice(0,15).map(e=>{
    const qcls=e.quality&&(e.quality.includes('Excellent')||e.quality.includes('Good'))?'badge-green':e.quality&&e.quality.includes('Fair')?'badge-orange':'badge-red';
    return `<tr><td>${fmtD(e.date)}</td><td>${e.bedtime}</td><td>${e.wakeup}</td><td><strong>${e.hours}h</strong></td><td><span class="badge-pill ${qcls}">${e.quality||'—'}</span></td><td><button class="del-btn" onclick="deleteEntry(${e.id})">🗑</button></td></tr>`;
  }).join('');
}

// ── VITALS TAB ──
function renderVitalsTab() {
  const all=byType('vitals'); const latest=all[0];
  const cards=[
    {icon:'💓',val:latest?.hr?latest.hr+' BPM':'—',label:'Heart Rate',ok:latest?.hr?+latest.hr<100:null},
    {icon:'🩸',val:latest?latest.bpS+'/'+latest.bpD:'—',label:'Blood Pressure',ok:latest?.bpS?+latest.bpS<130:null},
    {icon:'🌡️',val:latest?.temp?latest.temp+'°C':'—',label:'Temperature',ok:latest?.temp?+latest.temp<=37.5:null},
  ];
  document.getElementById('vitalsDisplay').innerHTML=cards.map(({icon,val,label,ok})=>{
    const col=ok===null?'':ok?'#00c896':'#ffb347';
    const status=ok===null?'':`<span class="vital-status" style="background:${col}20;color:${col}">${ok?'Normal':'Elevated'}</span>`;
    return `<div class="vital-card"><div class="vital-icon">${icon}</div><div class="vital-val">${val}</div><div class="vital-label">${label}</div>${status}</div>`;
  }).join('');

  const tbody=document.getElementById('vitalsTableBody');
  if(!all.length){tbody.innerHTML='<tr><td colspan="6"><div class="empty-state"><div class="es-icon">💓</div><p>No vitals logged yet</p></div></td></tr>';return;}
  tbody.innerHTML=all.slice(0,15).map(e=>`<tr><td>${fmtD(e.date)}</td><td>${e.time}</td><td>${e.hr||'—'} BPM</td><td>${e.bpS||'—'}</td><td>${e.bpD||'—'}</td><td>${e.temp||'—'}°C</td><td><button class="del-btn" onclick="deleteEntry(${e.id})">🗑</button></td></tr>`).join('');
}

// ── ANALYTICS TAB ──
function renderAnalyticsTab() {
  const weights=byType('weight');
  if(weights.length) {
    const sorted=[...weights].sort((a,b)=>a.date.localeCompare(b.date));
    const s=+sorted[0].weight, c=+sorted[sorted.length-1].weight;
    document.getElementById('anStartWeight').textContent=s+' kg';
    document.getElementById('anCurrentWeight').textContent=c+' kg';
    const ch=(c-s).toFixed(1);
    const cel=document.getElementById('anWeightChange');
    cel.textContent=(ch>0?'+':'')+ch+' kg';
    cel.style.color=ch<0?'#00c896':'#ff6b6b';
  }

  const wData=[], wLabels=[];
  for(let i=29;i>=0;i--){
    const d=new Date(); d.setDate(d.getDate()-i);
    const ds=d.toISOString().split('T')[0];
    const e=weights.find(x=>x.date===ds);
    wLabels.push(i%7===0?fmtD(ds):'');
    wData.push(e?+e.weight:null);
  }
  const ctx2=document.getElementById('weightChart').getContext('2d');
  if(charts.weight) charts.weight.destroy();
  const wGrad=ctx2.createLinearGradient(0,0,0,200); wGrad.addColorStop(0,'rgba(0,200,150,.2)'); wGrad.addColorStop(1,'rgba(0,200,150,0)');
  charts.weight=new Chart(ctx2,{type:'line',data:{labels:wLabels,datasets:[{data:wData,borderColor:'#00c896',borderWidth:2.5,tension:.4,pointRadius:4,pointBackgroundColor:'#00c896',spanGaps:true,backgroundColor:wGrad,fill:true}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{display:false},ticks:{color:'#9499b7',font:{size:11}}},y:{grid:{color:'rgba(190,195,207,.3)'},ticks:{color:'#9499b7',font:{size:11}}}}}});

  const iL=[], bL=[], cL=[];
  for(let i=6;i>=0;i--){
    const d=new Date(); d.setDate(d.getDate()-i);
    const ds=d.toISOString().split('T')[0];
    cL.push(d.toLocaleDateString('en-US',{weekday:'short'}));
    const m=load().entries.filter(e=>e.type==='meal'&&e.date===ds);
    const w=load().entries.filter(e=>e.type==='workout'&&e.date===ds);
    iL.push(m.reduce((s,e)=>s+(+e.calories||0),0));
    bL.push(w.reduce((s,e)=>s+(+e.calories||0),0));
  }
  const ctx3=document.getElementById('calsCompareChart').getContext('2d');
  if(charts.cals) charts.cals.destroy();
  charts.cals=new Chart(ctx3,{type:'bar',data:{labels:cL,datasets:[{label:'Intake',data:iL,backgroundColor:'rgba(255,179,71,.7)',borderRadius:6},{label:'Burned',data:bL,backgroundColor:'rgba(79,126,248,.7)',borderRadius:6}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#6c7293',font:{family:'DM Sans'}}}},scales:{x:{grid:{display:false},ticks:{color:'#9499b7',font:{size:11}}},y:{grid:{color:'rgba(190,195,207,.3)'},ticks:{color:'#9499b7',font:{size:11}}}}}});

  const a7c=[], a7s=[], a7w=[];
  for(let i=6;i>=0;i--){
    const d=new Date(); d.setDate(d.getDate()-i);
    const ds=d.toISOString().split('T')[0];
    const wo=load().entries.filter(e=>e.type==='workout'&&e.date===ds);
    const wa=load().entries.filter(e=>e.type==='water'&&e.date===ds);
    a7c.push(wo.reduce((s,e)=>s+(+e.calories||0),0));
    a7s.push(wo.reduce((s,e)=>s+(+e.steps||0),0));
    a7w.push(wa.reduce((s,e)=>s+(+e.glasses||0),0));
  }
  const avg=arr=>(arr.reduce((a,b)=>a+b,0)/arr.length).toFixed(0);
  document.getElementById('avgStats').innerHTML=[
    {icon:'🔥',val:avg(a7c),label:'Avg Cal Burned'},
    {icon:'🥾',val:(+avg(a7s)).toLocaleString(),label:'Avg Steps'},
    {icon:'💧',val:avg(a7w)+' glasses',label:'Avg Water'},
    {icon:'😴',val:byType('sleep').slice(0,7).filter(s=>s.hours>0).length?((byType('sleep').slice(0,7).reduce((s,e)=>s+(+e.hours||0),0)/byType('sleep').slice(0,7).length).toFixed(1)+'h avg'):'Track sleep',label:'Sleep Avg'},
  ].map(({icon,val,label})=>`<div class="wt-sum-card"><div style="font-size:24px;margin-bottom:6px">${icon}</div><div class="wt-sum-val">${val}</div><div class="wt-sum-label">${label}</div></div>`).join('');
}

// ── HISTORY TAB ──
function renderHistoryTab() {
  const all=[...load().entries].sort((a,b)=>b.id-a.id);
  document.getElementById('historyCount').textContent=all.length+' entries';
  const tbody=document.getElementById('historyTableBody');
  if(!all.length){tbody.innerHTML='<tr><td colspan="5"><div class="empty-state"><div class="es-icon">📋</div><p>No entries yet</p></div></td></tr>';return;}
  const icons={meal:'🥗',workout:'🏋️',water:'💧',sleep:'😴',weight:'⚖️',vitals:'💓'};
  tbody.innerHTML=all.map(e=>{
    const sum=e.type==='meal'?e.name:e.type==='workout'?e.name:e.type==='water'?e.glasses+' glasses':e.type==='sleep'?e.hours+'h sleep':e.type==='weight'?e.weight+' kg':'Vitals';
    const det=e.type==='meal'?`${e.calories||0} kcal · P${e.protein||0}g C${e.carbs||0}g F${e.fat||0}g`:e.type==='workout'?`${e.duration||0} min · ${e.calories||0} cal`:e.type==='sleep'?e.quality:'';
    return `<tr><td>${fmtD(e.date)} ${e.time}</td><td>${icons[e.type]||'📌'} ${e.type}</td><td><strong>${sum}</strong></td><td style="color:var(--muted);font-size:12px">${det}</td><td><button class="del-btn" onclick="deleteEntry(${e.id})">🗑</button></td></tr>`;
  }).join('');
}

// ── CALENDAR ──
function renderCalendar() {
  const now=new Date(); now.setMonth(now.getMonth()+calOff);
  const yr=now.getFullYear(), mo=now.getMonth();
  document.getElementById('calMonthLabel').textContent=now.toLocaleDateString('en-US',{month:'long',year:'numeric'});
  const dateDots=new Set(load().entries.map(e=>e.date));
  const firstDay=new Date(yr,mo,1).getDay();
  const daysInMonth=new Date(yr,mo+1,0).getDate();
  const td=today();
  const grid=document.getElementById('calGrid');
  const days=['Su','Mo','Tu','We','Th','Fr','Sa'];
  grid.innerHTML=days.map(d=>`<div class="cal-header">${d}</div>`).join('');
  for(let i=0;i<firstDay;i++){const pd=new Date(yr,mo,-firstDay+i+1);grid.innerHTML+=`<div class="cal-day other-month">${pd.getDate()}</div>`;}
  for(let d=1;d<=daysInMonth;d++){
    const ds=`${yr}-${String(mo+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const cls=['cal-day',ds===td?'today':'',dateDots.has(ds)?'has-data':''].filter(Boolean).join(' ');
    grid.innerHTML+=`<div class="${cls}" onclick="showCalDay('${ds}')">${d}</div>`;
  }
}
function changeCalMonth(n){calOff+=n;renderCalendar();}
function goToToday(){calOff=0;renderCalendar();}
function showCalDay(ds) {
  document.querySelectorAll('.cal-day').forEach(d=>d.classList.remove('selected'));
  event.target.classList.add('selected');
  document.getElementById('calDetailTitle').textContent=new Date(ds+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const day=load().entries.filter(e=>e.date===ds);
  const cont=document.getElementById('calDetailContent');
  if(!day.length){cont.innerHTML='<div class="empty-state"><p>No data logged for this day.</p></div>';return;}
  const icons={meal:'🥗',workout:'🏋️',water:'💧',sleep:'😴',weight:'⚖️',vitals:'💓'};
  cont.innerHTML=day.map(e=>{
    const d=e.type==='meal'?`${e.mealType}: ${e.name} — ${e.calories||0} kcal`:e.type==='workout'?`${e.name} — ${e.duration||0} min, ${e.calories||0} cal`:e.type==='water'?`Water: ${e.glasses} glasses`:e.type==='sleep'?`Sleep: ${e.hours}h (${e.quality})`:e.type==='weight'?`Weight: ${e.weight} kg`:`Vitals: HR ${e.hr} BPM`;
    return `<div class="activity-item"><div class="activity-dot">${icons[e.type]||'📌'}</div><div><div class="activity-title">${d}</div><div class="activity-time">${e.time}</div></div></div>`;
  }).join('');
}

// ── WATER CUPS ──
function renderWaterCups() {
  const el=document.getElementById('waterCups');
  const td=today(); const water=byDate('water',td);
  const filled=water.reduce((s,e)=>s+(+e.glasses||0),0);
  waterTemp=filled;
  document.getElementById('waterStepVal').textContent=waterTemp;
  el.innerHTML='';
  for(let i=1;i<=8;i++){
    const c=document.createElement('div');
    c.className='water-cup'+(i<=filled?' filled':'');
    c.innerHTML='<span class="cup-icon">🥤</span>';
    c.onclick=()=>toggleCup(i);
    el.appendChild(c);
  }
  document.getElementById('waterCupsLabel').textContent=`${filled} glasses (${(filled*0.25).toFixed(1)}L)`;
}
function toggleCup(n){waterTemp=waterTemp>=n?n-1:n;syncCups();}
function adjustWater(n){waterTemp=Math.max(0,Math.min(20,waterTemp+n));syncCups();}
function syncCups(){
  document.getElementById('waterStepVal').textContent=waterTemp;
  document.querySelectorAll('.water-cup').forEach((c,i)=>c.classList.toggle('filled',i<waterTemp));
  document.getElementById('waterCupsLabel').textContent=`${waterTemp} glasses (${(waterTemp*0.25).toFixed(1)}L)`;
}

// ── MODALS ──
function openModal(id){closeAllModals();document.getElementById(id).classList.add('open');if(id==='waterModal')renderWaterCups();}
function closeModal(id){document.getElementById(id).classList.remove('open');}
function closeAllModals(){document.querySelectorAll('.modal-overlay').forEach(m=>m.classList.remove('open'));}

// ── SAVE functions ──
function saveMeal() {
  const name=document.getElementById('mealName').value.trim();
  if(!name) return toast('⚠️','Enter a meal name');
  addEntry({type:'meal',name,mealType:document.getElementById('mealType').value,calories:document.getElementById('mealCals').value,protein:document.getElementById('mealProtein').value,carbs:document.getElementById('mealCarbs').value,fat:document.getElementById('mealFat').value,notes:document.getElementById('mealNotes').value});
  ['mealName','mealCals','mealProtein','mealCarbs','mealFat','mealNotes'].forEach(i=>document.getElementById(i).value='');
  closeModal('mealModal'); refreshAll(); toast('🥗','Meal logged!');
}

function saveWorkout() {
  const name=document.getElementById('woName').value.trim();
  if(!name) return toast('⚠️','Enter a workout name');
  addEntry({type:'workout',name,woType:document.getElementById('woType').value,duration:document.getElementById('woDuration').value,calories:document.getElementById('woCals').value,steps:document.getElementById('woSteps').value,intensity:document.getElementById('woIntensity').value,notes:document.getElementById('woNotes').value});
  ['woName','woDuration','woCals','woSteps','woNotes'].forEach(i=>document.getElementById(i).value='');
  closeModal('workoutModal'); refreshAll(); toast('🏋️','Workout logged!');
}

function saveWater() {
  const td=today();
  const data=load();
  data.entries=data.entries.filter(e=>!(e.type==='water'&&e.date===td));
  save(data);
  addEntry({type:'water',glasses:waterTemp});
  closeModal('waterModal'); refreshAll(); toast('💧','Water updated!');
}

function saveSleep() {
  const bed=document.getElementById('sleepBed').value, wake=document.getElementById('sleepWake').value;
  if(!bed||!wake) return toast('⚠️','Enter bedtime and wake time');
  const bm=+bed.split(':')[0]*60+(+bed.split(':')[1]);
  let wm=+wake.split(':')[0]*60+(+wake.split(':')[1]);
  if(wm<bm) wm+=24*60;
  const hours=((wm-bm)/60).toFixed(1);
  addEntry({type:'sleep',bedtime:bed,wakeup:wake,hours,quality:document.getElementById('sleepQuality').value,date:document.getElementById('sleepDate').value,notes:document.getElementById('sleepNotes').value});
  closeModal('sleepModal'); refreshAll(); toast('😴','Sleep logged!');
}

function saveWeight() {
  const w=document.getElementById('weightVal').value;
  if(!w) return toast('⚠️','Enter your weight');
  addEntry({type:'weight',weight:+w,date:document.getElementById('weightDate').value,notes:document.getElementById('weightNotes').value});
  document.getElementById('weightVal').value='';
  closeModal('weightModal'); refreshAll(); toast('⚖️','Weight logged!');
}

function saveVitals() {
  addEntry({type:'vitals',hr:document.getElementById('vitHr').value,bpS:document.getElementById('vitBpS').value,bpD:document.getElementById('vitBpD').value,temp:document.getElementById('vitTemp').value,notes:document.getElementById('vitNotes').value});
  ['vitHr','vitBpS','vitBpD','vitTemp','vitNotes'].forEach(i=>document.getElementById(i).value='');
  closeModal('vitalsModal'); refreshAll(); toast('💓','Vitals logged!');
}

// ── SETTINGS ──
function loadSettings() {
  const {settings}=load();
  document.getElementById('setName').value=settings.name||'';
  document.getElementById('setAge').value=settings.age||'';
  document.getElementById('setGender').value=settings.gender||'Male';
  document.getElementById('setHeight').value=settings.height||'';
  document.getElementById('setWeight').value=settings.weight||'';
  document.getElementById('setGoalWeight').value=settings.goalWeight||'';
  document.getElementById('setCalGoal').value=settings.calGoal||2000;
  document.getElementById('setStepsGoal').value=settings.stepsGoal||10000;
  document.getElementById('setWaterGoal').value=settings.waterGoal||8;
  document.getElementById('setSleepGoal').value=settings.sleepGoal||8;
}

function saveSettings() {
  const data=load();
  data.settings={
    ...data.settings,
    name:document.getElementById('setName').value||'Alex',
    age:+document.getElementById('setAge').value,
    gender:document.getElementById('setGender').value,
    height:+document.getElementById('setHeight').value,
    weight:+document.getElementById('setWeight').value,
    goalWeight:+document.getElementById('setGoalWeight').value,
    calGoal:+document.getElementById('setCalGoal').value||2000,
    stepsGoal:+document.getElementById('setStepsGoal').value||10000,
    waterGoal:+document.getElementById('setWaterGoal').value||8,
    sleepGoal:+document.getElementById('setSleepGoal').value||8,
    onboarded:true
  };
  save(data); refreshAll(); toast('⚙️','Settings saved!');
}

function confirmClear() {
  if(confirm('Delete ALL data? This cannot be undone.')) { localStorage.removeItem(STORE); location.reload(); }
}

function exportData() {
  const b=new Blob([JSON.stringify(load(),null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=`healthpro_${today()}.json`; a.click();
  toast('📥','Data exported!');
}

function signOut() {
  if(confirm('Are you sure you want to sign out?')) {
    // BUG FIX: clear session so auth guard works properly on next visit
    sessionStorage.removeItem('hp_auth');
    window.location.href = 'login.html';
  }
}

// ── ONBOARDING ──
let onboardStep = 0;
const totalOnboardSteps = 3;

function openOnboarding() {
  document.getElementById('onboardingModal').classList.add('open');
  showOnboardStep(0);
}

function showOnboardStep(step) {
  onboardStep = step;
  document.querySelectorAll('.onboarding-page').forEach((p,i) => {
    p.classList.toggle('active', i === step);
  });
  document.querySelectorAll('.onboarding-step-dot').forEach((d,i) => {
    d.classList.remove('active','done');
    if(i === step) d.classList.add('active');
    else if(i < step) d.classList.add('done');
  });
  const nextBtn = document.getElementById('onboardNextBtn');
  const backBtn = document.getElementById('onboardBackBtn');
  nextBtn.textContent = step === totalOnboardSteps - 1 ? '🚀 Get Started' : 'Next →';
  backBtn.style.display = step === 0 ? 'none' : 'inline-flex';
}

function onboardNext() {
  if(onboardStep === 0) {
    const name = document.getElementById('obName').value.trim();
    if(!name) { toast('⚠️','Please enter your name'); return; }
    showOnboardStep(1);
  } else if(onboardStep === 1) {
    const h = document.getElementById('obHeight').value;
    const w = document.getElementById('obWeight').value;
    if(!h || !w) { toast('⚠️','Please enter height and weight'); return; }
    showOnboardStep(2);
  } else {
    const data = load();
    data.settings = {
      ...data.settings,
      name: document.getElementById('obName').value.trim() || 'User',
      age: +document.getElementById('obAge').value || 25,
      gender: document.getElementById('obGender').value,
      height: +document.getElementById('obHeight').value || 170,
      weight: +document.getElementById('obWeight').value || 70,
      goalWeight: +document.getElementById('obGoalWeight').value || (+document.getElementById('obWeight').value || 65),
      calGoal: +document.getElementById('obCalGoal').value || 2000,
      stepsGoal: +document.getElementById('obStepsGoal').value || 10000,
      waterGoal: +document.getElementById('obWaterGoal').value || 8,
      sleepGoal: +document.getElementById('obSleepGoal').value || 8,
      onboarded: true,
      seeded: data.settings.seeded  // BUG FIX: preserve seeded flag
    };
    save(data);
    // BUG FIX: set session in case they reached onboarding directly
    sessionStorage.setItem('hp_auth', '1');
    closeModal('onboardingModal');
    refreshAll();
    loadSettings();
    toast('🎉','Welcome to HealthPro! Your profile is set up.');
  }
}

function onboardBack() {
  if(onboardStep > 0) showOnboardStep(onboardStep - 1);
}

// ── UTILS ──
function animCount(el, target) {
  const s=performance.now(); const dur=900;
  function tick(n){ const p=Math.min((n-s)/dur,1); el.textContent=Math.floor(target*(1-(1-p)**3)).toLocaleString(); if(p<1) requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
}

let toastTm;
function toast(icon, msg) {
  document.getElementById('toastIcon').textContent=icon;
  document.getElementById('toastMsg').textContent=msg;
  const t=document.getElementById('toast'); t.classList.add('show');
  clearTimeout(toastTm); toastTm=setTimeout(()=>t.classList.remove('show'),2800);
}

// scroll reveal
setTimeout(()=>{
  const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity='1';e.target.style.transform='translateY(0)';obs.unobserve(e.target);}});},{threshold:.1});
  document.querySelectorAll('.metric-card,.card').forEach(el=>{el.style.opacity='0';el.style.transform='translateY(20px)';el.style.transition='opacity .5s ease,transform .5s ease,box-shadow .3s';obs.observe(el);});
},100);
