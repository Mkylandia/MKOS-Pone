// MKOS 0.1 – Interaktionen & "OS"-Features
const root = document.documentElement;
const device = document.getElementById('device');
const lock = document.getElementById('lockscreen');
const home = document.getElementById('homescreen');
const appShell = document.getElementById('app-shell');
const appContent = document.getElementById('app-content');
const appTitle = document.getElementById('app-title');
const btnHome = document.getElementById('btnBackHome');
const btnSwitcher = document.getElementById('btnSwitcher');
const switcher = document.getElementById('switcher');
const switcherList = document.getElementById('switcher-list');
const controlCenter = document.getElementById('control-center');
const notiCenter = document.getElementById('noti-center');
const notiList = document.getElementById('noti-list');
const grid = document.getElementById('app-grid');
const indicators = document.getElementById('page-indicators');

// Demo Apps
const apps = [
  { id:'photos', name:'Fotos', icon:'🖼️', content: photosApp },
  { id:'notes', name:'Notizen', icon:'📝', content: notesApp },
  { id:'calendar', name:'Kalender', icon:'📆', content: calendarApp, badge: '2' },
  { id:'weather', name:'Wetter', icon:'⛅', content: weatherApp },
  { id:'mail', name:'Mail', icon:'✉️', content: mailApp, badge:'5' },
  { id:'music', name:'Musik', icon:'🎧', content: musicApp },
  { id:'browser', name:'Browser', icon:'🌐', content: browserApp },
  { id:'files', name:'Dateien', icon:'📁', content: filesApp },
];

// Build grid
function renderGrid(){
  grid.innerHTML = '';
  apps.forEach(a => {
    const li = document.createElement('li');
    li.className = 'app-tile';
    li.tabIndex = 0;
    li.setAttribute('role','button');
    li.dataset.app = a.id;
    li.innerHTML = \`
      <div class="app-icon">\${a.icon}</div>
      <div class="app-name">\${a.name}</div>
      \${a.badge ? '<span class="badge">'+a.badge+'</span>' : ''}
    \`;
    li.addEventListener('click', () => openApp(a));
    grid.appendChild(li);
  });
}
renderGrid();

/* Time & Date */
function updateClock(){
  const now = new Date();
  const t = now.toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'});
  const d = now.toLocaleDateString('de-DE', { weekday:'long', day:'2-digit', month:'long' });
  document.getElementById('lockTime').textContent = t;
  document.getElementById('lockDate').textContent = d;
  document.querySelector('#statusbar .pill').textContent = t;
}
setInterval(updateClock, 1000);
updateClock();

/* Unlock gesture */
let startY = null;
device.addEventListener('pointerdown', (e) => { startY = e.clientY; });
device.addEventListener('pointerup', (e) => {
  if(startY === null) return;
  const dy = startY - e.clientY;
  if(lock.classList.contains('hidden')){
    // Home gesture: swipe up to go home from app/switcher
    if(dy > 40){
      goHome();
    }
  } else {
    if(dy > 40){ unlock(); }
  }
  startY = null;
});

function unlock(){
  lock.classList.add('hidden');
  home.classList.add('active');
  toast('Willkommen bei MKOS 0.1 ✨');
}

function goHome(){
  appShell.classList.remove('active');
  switcher.classList.remove('active');
  home.classList.add('active');
}

btnHome.addEventListener('click', goHome);

// Notifications demo
let notiId = 1;
function addNotif(title, body){
  const li = document.createElement('li');
  li.className = 'noti';
  li.innerHTML = \`
    <div class="meta"><strong>\${title}</strong><span>\${new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}</span></div>
    <div class="body">\${body}</div>
  \`;
  notiList.prepend(li);
}
addNotif('System', 'Willkommen! Wische nach oben zum Entsperren.');

// Pull-down gestures (top for notifications, top-right for control center)
let pullStart = null;
device.addEventListener('touchstart', (e)=> {
  const t = e.touches[0];
  pullStart = { x: t.clientX, y: t.clientY, time: Date.now() };
}, {passive:true});

device.addEventListener('touchend', (e)=> {
  if(!pullStart) return;
  const t = e.changedTouches[0];
  const dy = t.clientY - pullStart.y;
  const dx = t.clientX - pullStart.x;
  const angle = Math.abs(Math.atan2(dy, dx)) * 180 / Math.PI;
  const fromTopRight = pullStart.y < 80 && pullStart.x > device.clientWidth * 0.65;
  const fromTop = pullStart.y < 80;
  if(dy > 40 && fromTopRight){ toggleCC(true); }
  else if(dy > 40 && fromTop){ toggleNoti(true); }
  pullStart = null;
}, {passive:true});

function toggleCC(state){
  if(state === undefined) controlCenter.classList.toggle('active');
  else controlCenter.classList.toggle('active', state);
  if(controlCenter.classList.contains('active')){
    notiCenter.classList.remove('active');
  }
}
function toggleNoti(state){
  if(state === undefined) notiCenter.classList.toggle('active');
  else notiCenter.classList.toggle('active', state);
  if(notiCenter.classList.contains('active')){
    controlCenter.classList.remove('active');
  }
}
document.addEventListener('keydown', (e)=>{
  if(e.key === 'n') toggleNoti();
  if(e.key === 'c') toggleCC();
});

// Control tiles
controlCenter.addEventListener('click', (e)=>{
  const t = e.target.closest('.tile.toggle');
  if(t){
    const now = t.getAttribute('aria-pressed') === 'true';
    t.setAttribute('aria-pressed', String(!now));
    toast((t.querySelector('span')?.textContent || 'Umschalten') + (now ? ' aus' : ' an'));
  }
});
document.getElementById('toggleTheme').addEventListener('click', ()=>{
  root.classList.toggle('light');
});
document.getElementById('btnSettings').addEventListener('click', ()=>{
  document.getElementById('settings').showModal();
});

const brightness = document.getElementById('brightness');
brightness.addEventListener('input', ()=>{
  const val = brightness.value;
  document.getElementById('wallpaper').style.filter = \`brightness(\${val/100}) saturate(1.05)\`;
});
document.getElementById('volume').addEventListener('input', ()=>{
  // fake feedback
  addNotif('Lautstärke', 'Level: ' + document.getElementById('volume').value);
});

// Settings bindings
document.getElementById('wpGradient').addEventListener('input', (e)=>{
  const c = e.target.value;
  document.getElementById('wallpaper').style.background = \`conic-gradient(from 200deg at 50% 50%, \${c}, #9333ea, #f43f5e, \${c})\`;
});
document.getElementById('accent').addEventListener('input', (e)=>{
  root.style.setProperty('--accent', e.target.value);
});
document.getElementById('radius').addEventListener('input', (e)=>{
  root.style.setProperty('--radius', e.target.value + 'px');
});
document.getElementById('reduceMotion').addEventListener('change', (e)=>{
  if(e.target.checked){
    root.style.setProperty('--blur', '0px');
    document.body.style.setProperty('transition', 'none');
  } else {
    root.style.removeProperty('--blur');
    document.body.style.removeProperty('transition');
  }
});

// App handling
const openApps = new Map(); // id -> {title, preview, node}

function openApp(app){
  appTitle.textContent = app.name;
  appContent.innerHTML = '';
  const container = document.createElement('div');
  container.className = 'app-card app-section';
  app.content(container); // render content
  appContent.appendChild(container);

  appShell.classList.add('active');
  home.classList.remove('active');
  // save to switcher
  openApps.set(app.id, { title: app.name, preview: container.textContent.slice(0, 120) });
  renderSwitcher();
}

btnSwitcher.addEventListener('click', ()=>{
  renderSwitcher();
  switcher.classList.add('active');
});

function renderSwitcher(){
  switcherList.innerHTML = '';
  for(const [id, info] of openApps.entries()){
    const li = document.createElement('li');
    li.className = 'card';
    li.innerHTML = \`<h4>\${info.title}</h4><div class="preview">\${info.preview}</div>\`;
    li.addEventListener('click', ()=>{
      const app = apps.find(a=>a.id===id);
      if(app) openApp(app);
      switcher.classList.remove('active');
    });
    switcherList.appendChild(li);
  }
}

/* Small helper toast */
function toast(text){
  const t = document.createElement('div');
  t.textContent = text;
  Object.assign(t.style, {
    position:'absolute', left:'50%', bottom:'80px', transform:'translateX(-50%)',
    background:'rgba(0,0,0,.55)', color:'#fff', padding:'8px 12px', borderRadius:'999px',
    backdropFilter:'blur(8px)', boxShadow:'0 10px 30px rgba(0,0,0,.35)', fontSize:'12px', zIndex:50, opacity:'0'
  });
  device.appendChild(t);
  requestAnimationFrame(()=>{
    t.style.transition = 'opacity .2s ease, transform .2s ease';
    t.style.opacity = '1'; t.style.transform = 'translateX(-50%) translateY(-6px)';
    setTimeout(()=>{
      t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(0)';
      setTimeout(()=> t.remove(), 200);
    }, 1500);
  });
}

// Demo app implementations
function photosApp(root){
  const grid = document.createElement('div');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
  grid.style.gap = '6px';
  for(let i=0;i<12;i++){
    const ph = document.createElement('div');
    ph.style.aspectRatio='1/1';
    ph.style.borderRadius='12px';
    ph.style.background = `linear-gradient(135deg, hsl(${(i*30)%360} 70% 55%), hsl(${(i*30+60)%360} 70% 45%))`;
    grid.appendChild(ph);
  }
  root.appendChild(el('h3','Galerie'));
  root.appendChild(grid);
}

function notesApp(root){
  root.appendChild(el('h3','Notizen'));
  const input = document.createElement('textarea');
  input.placeholder = 'Schreibe eine Notiz...';
  input.style.width='100%'; input.style.minHeight='120px'; input.style.borderRadius='12px';
  input.style.padding='10px'; input.style.background='rgba(255,255,255,.08)'; input.style.color='inherit';
  const list = document.createElement('ul'); list.style.listStyle='none'; list.style.padding='0'; list.style.marginTop='10px';
  const btn = document.createElement('button'); btn.textContent='Speichern'; btn.className='chip';
  btn.addEventListener('click', ()=>{
    const li = document.createElement('li');
    li.textContent = '🗒️ ' + input.value; li.style.padding='8px 10px'; li.style.background='rgba(255,255,255,.06)'; li.style.borderRadius='10px'; li.style.margin='6px 0';
    list.prepend(li); input.value='';
  });
  root.append(input, btn, list);
}

function calendarApp(root){
  root.appendChild(el('h3','Heute'));
  const d = new Date();
  const events = [
    { t: '09:30', n:'Daily Standup' },
    { t: '13:00', n:'Lunch mit Alex' },
    { t: '16:15', n:'MKOS Roadmap' },
  ];
  for(const e of events){
    const row = document.createElement('div');
    row.className = 'row'; row.style.justifyContent='space-between';
    row.innerHTML = \`<strong>\${e.t}</strong><span>\${e.n}</span>\`;
    root.appendChild(row);
  }
}

function weatherApp(root){
  root.appendChild(el('h3','Wetter (Demo)'));
  const w = document.createElement('div');
  w.className='row';
  w.innerHTML = '<span>⛅ 22°C | Leicht bewölkt</span><span>🌡️ Gefühlte 23°C</span>';
  root.appendChild(w);
}

function mailApp(root){
  root.appendChild(el('h3','Posteingang'));
  const list = document.createElement('ul'); list.style.listStyle='none'; list.style.padding=0;
  for(let i=1;i<=5;i++){
    const li = document.createElement('li');
    li.style.padding='10px'; li.style.borderRadius='12px'; li.style.margin='8px 0';
    li.style.background='rgba(255,255,255,.06)';
    li.innerHTML = \`<strong>Absender \${i}</strong><div>Betreff \${i}: Willkommen bei MKOS</div>\`;
    list.appendChild(li);
  }
  root.appendChild(list);
}

function musicApp(root){
  root.appendChild(el('h3','Musik'));
  const p = document.createElement('div'); p.className='row';
  const play = document.createElement('button'); play.textContent='▶️ / ⏸️'; play.className='chip';
  const seek = document.createElement('input'); seek.type='range'; seek.value=30;
  seek.style.flex='1';
  play.addEventListener('click',()=> toast('Play/Pause'));
  root.append(p, play, seek);
}

function browserApp(root){
  root.appendChild(el('h3','Browser (Demo)'));
  const address = document.createElement('input'); address.placeholder='Adresse eingeben (Demo)'; address.style.width='100%';
  address.style.borderRadius='999px'; address.style.padding='8px 12px'; address.style.background='rgba(255,255,255,.08)'; address.style.color='inherit';
  const page = document.createElement('div'); page.className='app-card'; page.textContent='Hier würde eine Webseite erscheinen.';
  root.append(address, page);
}

function filesApp(root){
  root.appendChild(el('h3','Dateien'));
  const list = document.createElement('ul'); list.style.listStyle='none'; list.style.padding=0;
  ['Dokumente', 'Bilder', 'Musik', 'Downloads'].forEach(n=>{
    const li = document.createElement('li');
    li.textContent = '📄 ' + n; li.style.padding='8px 10px'; li.style.background='rgba(255,255,255,.06)';
    li.style.borderRadius='10px'; li.style.margin='6px 0';
    list.appendChild(li);
  });
  root.appendChild(list);
}

// helpers
function el(tag, text){ const n=document.createElement(tag); n.textContent=text; return n; }

// Keyboard shortcuts
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape'){ goHome(); }
  if(e.key === 'ArrowDown'){ toggleNoti(true); }
  if(e.key === 'ArrowUp'){ toggleCC(true); }
});

// Start on lockscreen; hint: press Space to unlock
document.addEventListener('keydown', (e)=>{
  if(e.code === 'Space' && !e.repeat && !home.classList.contains('active')){ unlock(); }
});

// Build initial notifications
addNotif('Kalender', '2 Termine ausstehend');
addNotif('Mail', 'Du hast 5 neue Nachrichten');

// Accessibility: focus trapping in app view
appShell.addEventListener('transitionend', ()=>{
  if(appShell.classList.contains('active')) appContent.focus();
});