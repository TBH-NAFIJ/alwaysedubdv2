/* =====================================================================
   FIREBASE CONFIGURATION — এখানে আপনার Firebase প্রজেক্টের কনফিগ বসান
   (Firebase Console → Project settings → Your apps → Web app → Config)
   ===================================================================== */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDZkJFYVj2eDjKWU9HOPjw9tmjm8r9TgVQ",
  authDomain: "alwayedubd.firebaseapp.com",
  databaseURL: "https://alwayedubd-default-rtdb.firebaseio.com",
  projectId: "alwayedubd",
  storageBucket: "alwayedubd.firebasestorage.app",
  messagingSenderId: "225664609503",
  appId: "1:225664609503:web:17aa65fdb97dc2f8d70d6a"
};
/* ===================================================================== */

const DEFAULT_LOGO = 'https://raw.githubusercontent.com/TBH-NAFIJ/personal-bio/refs/heads/main/always_education_bd_logo.png';
const FALLBACK_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dbeafe"/><stop offset="1" stop-color="#dcfce7"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><g fill="#073B66" opacity=".55"><path d="M320 120l110 50-110 50-110-50z"/><path d="M250 205v40c0 15 31 28 70 28s70-13 70-28v-40l-70 32z"/></g></svg>');
const DEF_HOME = {
  heroTitle: 'আপনার স্বপ্ন পূরণের যাত্রা শুরু হোক Always Education BD-এর সাথে',
  heroDesc: 'অভিজ্ঞ শিক্ষকের তত্ত্বাবধানে রেকর্ডেড ক্লাস, নোট, মডেল টেস্ট ও অনলাইন পরীক্ষার মাধ্যমে নিজেকে তৈরি করুন — যেকোনো সময়, যেকোনো জায়গা থেকে।',
  heroImage: '',
  intro: 'Always Education BD একটি শিক্ষক-নির্ভর অনলাইন একাডেমি, যেখানে শিক্ষার্থীরা গোছানো কারিকুলামে ভিডিও লেকচার, স্টাডি ম্যাটেরিয়াল ও পরীক্ষার মাধ্যমে ধাপে ধাপে এগিয়ে যায়।',
  teacherIntro: '',
  benefits: [
    {icon:'fa-video',title:'রেকর্ডেড ভিডিও ক্লাস',text:'যেকোনো সময় বারবার দেখে শেখার সুবিধা।'},
    {icon:'fa-file-pdf',title:'নোট ও স্টাডি ম্যাটেরিয়াল',text:'চ্যাপ্টার অনুযায়ী PDF নোট ও ওয়ার্কশিট।'},
    {icon:'fa-pen-to-square',title:'অনলাইন পরীক্ষা',text:'MCQ পরীক্ষা ও মডেল টেস্টে স্বয়ংক্রিয় ফলাফল।'},
    {icon:'fa-chart-line',title:'প্রগ্রেস ট্র্যাকিং',text:'কতটুকু শেখা হলো তা সহজেই দেখুন।'}
  ],
  testimonials: [],
  sections: {}
};

/* ---------- Setup check ---------- */
const CONFIGURED = !String(FIREBASE_CONFIG.apiKey).startsWith('YOUR_');
let auth, db, TS;
if (CONFIGURED) { firebase.initializeApp(FIREBASE_CONFIG); auth = firebase.auth(); db = firebase.database(); TS = firebase.database.ServerValue.TIMESTAMP; }

/* ---------- State & helpers ---------- */
const S = { user:null, profile:null, branding:{}, home:{}, teacher:{}, cache:{}, registering:false, redirect:null, cleanup:null };
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => { try { const x = new URL(String(u||'').trim()); return (x.protocol==='http:'||x.protocol==='https:') ? x.href : ''; } catch(e){ return ''; } };
const toArr = o => o ? Object.entries(o).map(([id,v]) => (v && typeof v==='object') ? {id,...v} : {id,value:v}) : [];
const byOrder = (a,b) => (a.order||0)-(b.order||0) || (a.createdAt||0)-(b.createdAt||0);
const byNew = (a,b) => (b.createdAt||b.date||0)-(a.createdAt||a.date||0);
const fmtDate = t => t ? new Date(t).toLocaleDateString('bn-BD',{year:'numeric',month:'short',day:'numeric'}) : '—';
const fmtDT = t => t ? new Date(t).toLocaleString('bn-BD',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isPhone = v => /^(?:\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g,''));
const logo = () => safeUrl(S.branding.logo) || DEFAULT_LOGO;
const siteName = () => S.branding.name || 'Always Education BD';
const img = (u, alt='', cls='') => `<img class="${cls}" src="${esc(safeUrl(u)||FALLBACK_IMG)}" alt="${esc(alt)}" loading="lazy" onerror="this.onerror=null;this.src=FALLBACK_IMG">`;
const initial = n => esc((n||'?').trim().charAt(0).toUpperCase());
const avatar = (p, size) => `<div class="avatar" ${size?`style="width:${size}px;height:${size}px"`:''}>${p&&safeUrl(p.photo)?img(p.photo,p.name):initial(p&&p.name)}</div>`;
const AV = {open:['ভর্তি চলছে','green'], upcoming:['শীঘ্রই আসছে','gold'], closed:['ভর্তি বন্ধ','red']};
const priceTxt = c => c.type==='paid' ? '৳'+Number(c.price||0).toLocaleString('en-US') : 'ফ্রি';

function toast(msg, type='info'){
  const t = document.createElement('div'); t.className = 'toast '+type;
  t.innerHTML = `<i class="fa-solid ${type==='success'?'fa-circle-check':type==='error'?'fa-circle-exclamation':'fa-circle-info'}"></i><span>${esc(msg)}</span>`;
  $('#toasts').appendChild(t); setTimeout(()=>t.classList.add('out'),3400); setTimeout(()=>t.remove(),3900);
}
function openModal(html){ const m=$('#modal'); m.innerHTML = `<div class="mbox">${html}</div>`; m.classList.add('open'); }
function closeModal(){ const m=$('#modal'); m.classList.remove('open'); m.innerHTML=''; }
$('#modal').addEventListener('mousedown', e => { if(e.target.id==='modal' && !S.lockModal) closeModal(); });
function confirmBox(msg, okText='নিশ্চিত করুন'){
  return new Promise(res => {
    openModal(`<h3>নিশ্চিত করুন</h3><p class="muted" style="margin-bottom:18px">${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" id="cNo">বাতিল</button><button class="btn" id="cYes">${esc(okText)}</button></div>`);
    $('#cNo').onclick = () => { closeModal(); res(false); };
    $('#cYes').onclick = () => { closeModal(); res(true); };
  });
}
function btnLoading(b, on){ if(!b) return; b.classList.toggle('loading', on); b.disabled = on; }
function skeleton(n=3){ return `<div class="container page"><div class="sk" style="height:34px;width:240px;margin-bottom:20px"></div><div class="grid g3">${'<div class="sk sk-card"></div>'.repeat(n)}</div></div>`; }
const emptyBox = (icon, msg, extra='') => `<div class="empty"><i class="fa-solid ${icon}"></i><p>${esc(msg)}</p>${extra}</div>`;
function setErr(f, name, msg){ const fld = f.querySelector(`[name="${name}"]`)?.closest('.field'); if(!fld) return; fld.classList.toggle('bad', !!msg); const e = fld.querySelector('.err'); if(e) e.textContent = msg||''; }
function clearErr(f){ $$('.field.bad',f).forEach(x=>x.classList.remove('bad')); }
const fld = (label, name, type='text', ph='', extra='') => `<div class="field"><label>${label}</label><input name="${name}" type="${type}" placeholder="${ph}" ${extra}><div class="err"></div></div>`;
function authErr(e){
  const m = {'auth/email-already-in-use':'এই ইমেইলে আগেই অ্যাকাউন্ট খোলা হয়েছে।','auth/invalid-email':'ইমেইল সঠিক নয়।','auth/weak-password':'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।','auth/user-not-found':'এই ইমেইলে কোনো অ্যাকাউন্ট নেই।','auth/wrong-password':'ইমেইল বা পাসওয়ার্ড ভুল।','auth/invalid-credential':'ইমেইল বা পাসওয়ার্ড ভুল।','auth/too-many-requests':'অনেকবার চেষ্টা হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন।','auth/network-request-failed':'ইন্টারনেট সংযোগ পরীক্ষা করুন।','auth/user-disabled':'এই অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে।','auth/unauthorized-domain':'এই ডোমেইন Firebase-এর Authorized domains-এ যোগ করা নেই।','auth/operation-not-allowed':'Firebase-এ এই সাইন-ইন পদ্ধতি চালু করা হয়নি।','auth/account-exists-with-different-credential':'এই ইমেইলে অন্য পদ্ধতিতে অ্যাকাউন্ট আছে, সেই পদ্ধতিতে লগইন করুন।','auth/operation-not-supported-in-this-environment':'এই ব্রাউজারে Google লগইন চলে না, Chrome-এ খুলুন।'};
  return m[e.code] || ('সমস্যা হয়েছে: ' + (e.message||e.code||'অজানা ত্রুটি'));
}
const dbErr = e => (e && e.code==='PERMISSION_DENIED') || /permission_denied/i.test(e&&e.message||'') ? 'অনুমতি নেই — Firebase Rules পরীক্ষা করুন।' : ('ত্রুটি: '+(e&&e.message||e));

/* ---------- Data access ---------- */
async function get(path){ const s = await db.ref(path).once('value'); return s.val(); }
async function getPublished(node){ const s = await db.ref(node).orderByChild('published').equalTo(true).once('value'); return toArr(s.val()); }
function cached(key, fn, ttl=60000){
  const c = S.cache[key]; if(c && Date.now()-c.t < ttl) return c.p;
  const p = fn(); S.cache[key] = {t:Date.now(), p}; p.catch(()=>delete S.cache[key]); return p;
}
function bust(prefix){ Object.keys(S.cache).forEach(k => { if(k.startsWith(prefix)) delete S.cache[k]; }); }
const getCourses = () => cached('courses', async () => (await getPublished('courses')).sort(byNew));
const getNotices = () => cached('notices', async () => (await getPublished('notices')).sort(byNew));
const getExams = () => cached('exams', async () => (await getPublished('exams')).sort(byNew));
const getLessons = cid => cached('lessons_'+cid, async () => toArr(await get('lessons/'+cid)).sort(byOrder));
const getChapters = cid => cached('chapters_'+cid, async () => toArr(await get('chapters/'+cid)).sort(byOrder));
async function loadSite(){
  try {
    const [b,h,t] = await Promise.all([get('branding'), get('homepage'), get('teacherProfile')]);
    S.branding = b||{}; S.home = h||{}; S.teacher = t||{};
  } catch(e){ console.warn('site load', e); }
  document.title = 'Always Education BD | Online Learning Platform';
}
function pushNotification(type, title, text, link=''){
  const id = db.ref('notifications').push().key;
  return db.ref('notifications/'+id).set({type,title:String(title).slice(0,150),text:String(text).slice(0,400),link,read:false,createdAt:TS});
}

/* ---------- Video URL handling ---------- */
function ytEmbed(id){ return id && /^[\w-]{11}$/.test(id) ? {type:'iframe',src:'https://www.youtube-nocookie.com/embed/'+id+'?rel=0&modestbranding=1'} : {type:'none'}; }
function parseVideo(u){
  const url = safeUrl(u); if(!url) return {type:'none'};
  let x; try { x = new URL(url); } catch(e){ return {type:'none'}; }
  const h = x.hostname.replace(/^www\./,'');
  if(h==='youtu.be') return ytEmbed(x.pathname.slice(1));
  if(h.endsWith('youtube.com') || h==='youtube-nocookie.com'){
    if(x.pathname==='/watch') return ytEmbed(x.searchParams.get('v'));
    const m = x.pathname.match(/^\/(embed|shorts|live)\/([\w-]{11})/); if(m) return ytEmbed(m[2]);
  }
  if(h==='vimeo.com'){ const m = x.pathname.match(/\/(\d+)/); if(m) return {type:'iframe',src:'https://player.vimeo.com/video/'+m[1]}; }
  if(h==='player.vimeo.com') return {type:'iframe',src:url};
  if(h==='drive.google.com'){ const m = x.pathname.match(/\/file\/d\/([^/]+)/); if(m) return {type:'iframe',src:'https://drive.google.com/file/d/'+m[1]+'/preview'}; }
  if(/\.(mp4|webm|ogg)$/i.test(x.pathname)) return {type:'video',src:url};
  return {type:'link',src:url};
}
function videoHtml(u){
  const v = parseVideo(u);
  if(v.type==='iframe') return `<iframe src="${esc(v.src)}" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  if(v.type==='video') return `<video src="${esc(v.src)}" controls playsinline controlsList="nodownload"></video>`;
  if(v.type==='link') return `<div class="vfall"><i class="fa-solid fa-circle-play" style="font-size:46px;color:var(--gold)"></i><p>এই ভিডিওটি এখানে এমবেড করা যাচ্ছে না।</p><a class="btn gold" href="${esc(v.src)}" target="_blank" rel="noopener noreferrer">ভিডিও খুলুন</a></div>`;
  return `<div class="vfall"><i class="fa-solid fa-video-slash" style="font-size:46px"></i><p>ভিডিও লিংক সঠিক নয় বা এখনো যুক্ত করা হয়নি।</p></div>`;
}

/* ---------- Chrome (nav, drawer, bottom nav, footer) ---------- */
function navItems(){
  if(S.user) return [['dashboard','fa-gauge','ড্যাশবোর্ড'],['courses','fa-book-open','কোর্স'],['my-courses','fa-graduation-cap','আমার কোর্স'],['materials','fa-file-lines','স্টাডি ম্যাটেরিয়াল'],['exams','fa-pen-to-square','পরীক্ষা'],['results','fa-square-poll-vertical','ফলাফল'],['notices','fa-bell','নোটিশ'],['profile','fa-user','প্রোফাইল']];
  return [['home','fa-house','হোম'],['courses','fa-book-open','কোর্স'],['exams','fa-pen-to-square','পরীক্ষা'],['notices','fa-bell','নোটিশ'],['teacher','fa-chalkboard-user','শিক্ষক পরিচিতি'],['contact','fa-headset','যোগাযোগ']];
}
function renderChrome(){
  const items = navItems();
  const links = items.map(([r,i,t]) => `<a href="#/${r}" data-r="${r}"><i class="fa-solid ${i}"></i>${t}</a>`).join('');
  const right = S.user ? `<a href="#/home" data-r="home"><i class="fa-solid fa-house"></i></a><a href="javascript:void(0)" data-act="logout" title="লগআউট"><i class="fa-solid fa-right-from-bracket"></i></a>`
    : `<a href="#/login" data-r="login">লগইন</a><a href="#/register" class="nav-btn" data-r="register">রেজিস্টার</a>`;
  $('#top').innerHTML = `<div class="container nav"><a class="brand" href="#/home"><img src="${esc(logo())}" alt="${esc(siteName())}" onerror="this.onerror=null;this.src=DEFAULT_LOGO"><span>${esc(siteName())}</span></a><nav class="nav-links">${links}${right}</nav><button class="burger" data-act="openMenu" aria-label="মেনু"><i class="fa-solid fa-bars"></i></button></div>`;
  const dl = [['home','fa-house','হোম'],...items.filter(i=>i[0]!=='home'),...(S.user?[['teacher','fa-chalkboard-user','শিক্ষক পরিচিতি'],['contact','fa-headset','যোগাযোগ']]:[])];
  $('#drawer').innerHTML = `<div class="row sp" style="margin-bottom:14px"><img src="${esc(logo())}" style="height:44px" alt="" onerror="this.onerror=null;this.src=DEFAULT_LOGO"><button class="btn sm ghost" data-act="closeMenu"><i class="fa-solid fa-xmark"></i></button></div>${S.user?`<div class="row" style="padding:8px 12px 14px">${avatar(S.profile,44)}<div><b>${esc(S.profile?.name||'')}</b><div class="muted" style="font-size:12px">${esc(S.user.email)}</div></div></div>`:''}${dl.map(([r,i,t])=>`<a href="#/${r}" data-r="${r}" data-act="closeMenu"><i class="fa-solid ${i}"></i>${t}</a>`).join('')}${S.user?`<button class="dl" data-act="logout"><i class="fa-solid fa-right-from-bracket"></i>লগআউট</button>`:`<a href="#/login" data-act="closeMenu"><i class="fa-solid fa-right-to-bracket"></i>লগইন</a><a href="#/register" data-act="closeMenu"><i class="fa-solid fa-user-plus"></i>রেজিস্টার</a>`}`;
  const b = S.user ? [['home','fa-house','হোম'],['courses','fa-book-open','কোর্স'],['dashboard','fa-gauge','ড্যাশবোর্ড'],['exams','fa-pen-to-square','পরীক্ষা'],['profile','fa-user','প্রোফাইল']]
    : [['home','fa-house','হোম'],['courses','fa-book-open','কোর্স'],['exams','fa-pen-to-square','পরীক্ষা'],['notices','fa-bell','নোটিশ'],['login','fa-right-to-bracket','লগইন']];
  $('#bnav').innerHTML = b.map(([r,i,t]) => `<a href="#/${r}" data-r="${r}"><i class="fa-solid ${i}"></i>${t}</a>`).join('');
  const B = S.branding;
  const soc = [['facebook','fa-facebook-f'],['youtube','fa-youtube'],['telegram','fa-telegram'],['instagram','fa-instagram']].filter(([k])=>safeUrl(B[k])).map(([k,i])=>`<a href="${esc(safeUrl(B[k]))}" target="_blank" rel="noopener noreferrer" style="margin-right:12px;font-size:20px"><i class="fa-brands ${i}"></i></a>`).join('');
  $('#foot').innerHTML = `<div class="container"><div class="grid g3"><div><img class="fl-logo" src="${esc(logo())}" alt="" onerror="this.onerror=null;this.src=DEFAULT_LOGO"><h4>${esc(siteName())}</h4><p style="font-size:14px">${esc(B.description||'শিক্ষক-নির্ভর অনলাইন লার্নিং প্ল্যাটফর্ম।')}</p><div style="margin-top:12px">${soc}</div></div><div class="fl"><h4>দ্রুত লিংক</h4><a href="#/courses">কোর্স</a><a href="#/exams">পরীক্ষা</a><a href="#/notices">নোটিশ</a><a href="#/teacher">শিক্ষক পরিচিতি</a><a href="#/contact">যোগাযোগ</a></div><div class="fl"><h4>যোগাযোগ</h4>${B.phone?`<a href="tel:${esc(B.phone)}"><i class="fa-solid fa-phone"></i> ${esc(B.phone)}</a>`:''}${B.email?`<a href="mailto:${esc(B.email)}"><i class="fa-solid fa-envelope"></i> ${esc(B.email)}</a>`:''}${B.address?`<a href="javascript:void(0)"><i class="fa-solid fa-location-dot"></i> ${esc(B.address)}</a>`:''}</div></div><div class="copy">© ${new Date().getFullYear()} ${esc(siteName())}. সর্বস্বত্ব সংরক্ষিত। · Developed by RX Nafij</div></div>`;
  setActive(parseHash().name);
}
function setActive(n){
  $$('[data-r]').forEach(a => { const r=a.dataset.r; a.classList.toggle('active', r===n || (n==='course'&&r==='courses') || (n==='learn'&&r==='my-courses') || (n==='exam'&&r==='exams')); });
}

/* ---------- Router ---------- */
const PROTECTED = new Set(['dashboard','my-courses','materials','results','profile','learn','exam']);
const parseHash = () => { const h = location.hash.replace(/^#\/?/,'') || 'home'; const [name,...a] = h.split('/'); return {name, args:a.map(decodeURIComponent)}; };
let navId = 0;
async function router(){
  if(S.cleanup){ try{S.cleanup();}catch(e){} S.cleanup = null; }
  const {name,args} = parseHash(); const id = ++navId;
  $('#drawer').classList.remove('open'); $('#scrim').classList.remove('open');
  if(PROTECTED.has(name) && !S.user){ S.redirect = location.hash; toast('এই পেজ দেখতে লগইন করুন।','info'); goReplace('#/login'); return; }
  if((name==='login'||name==='register') && S.user){ goReplace('#/dashboard'); return; }
  const page = PAGES[name] || PAGES.notfound;
  app.innerHTML = skeleton();
  setActive(name);
  try {
    const r = await page(args);
    if(id !== navId) return;
    app.innerHTML = r.html; window.scrollTo(0,0); if(r.after) r.after();
  } catch(e){
    if(id !== navId) return;
    console.error(e);
    app.innerHTML = `<div class="container page">${emptyBox('fa-triangle-exclamation', dbErr(e), '<p style="margin-top:14px"><button class="btn" onclick="router()">আবার চেষ্টা করুন</button></p>')}</div>`;
  }
}
window.addEventListener('hashchange', router);

/* ---------- Back button: দ্রুত ২ বার ব্যাক চাপলে এক ধাপে শুরুর পেজে ফেরা ---------- */
const NAVSTACK = [location.hash || '#/home'];
let lastBack = 0, replacing = false, jumping = false;
function goReplace(h){ if(location.hash === h) return; replacing = true; location.replace(h); }
window.addEventListener('hashchange', () => {
  const h = location.hash || '#/home';
  if(jumping){ jumping = false; NAVSTACK.length = 0; NAVSTACK.push(h); return; }
  if(replacing){ replacing = false; NAVSTACK[NAVSTACK.length-1] = h; return; }
  if(NAVSTACK.length > 1 && NAVSTACK[NAVSTACK.length-2] === h){
    NAVSTACK.pop(); const now = Date.now();
    if(now - lastBack < 900 && NAVSTACK.length > 1){ lastBack = 0; jumping = true; history.go(-(NAVSTACK.length-1)); return; }
    lastBack = now;
  } else NAVSTACK.push(h);
});

/* ---------- Course card & enrollment helpers ---------- */
async function myEnrollments(){ return S.user ? (await get('enrollments/'+S.user.uid)) || {} : {}; }
function courseCard(c, enr){
  const e = enr && enr[c.id]; const av = AV[c.available||'open'] || AV.open;
  return `<article class="card course"><div class="thumb">${img(c.thumb,c.title)}<span class="badge ${c.type==='paid'?'gold':'green'}">${c.type==='paid'?'পেইড':'ফ্রি'}</span><span class="badge r ${av[1]}">${av[0]}</span></div><div class="course-b"><span class="muted" style="font-size:12px">${esc(c.category||'')}</span><h3>${esc(c.title)}</h3><p>${esc(c.description||'')}</p><div class="meta"><span><i class="fa-solid fa-chalkboard-user"></i>${esc(c.teacher||'—')}</span><span><i class="fa-solid fa-circle-play"></i>${Number(c.lessonCount||0)} লেসন</span></div><div class="course-f"><span class="price ${c.type==='paid'?'':'free'}">${priceTxt(c)}</span><a class="btn sm ${e&&e.status==='approved'?'green':''}" href="#/course/${esc(c.id)}">${e&&e.status==='approved'?'কোর্সে যান':'বিস্তারিত দেখুন'}</a></div></div></article>`;
}
const enrBadge = s => ({approved:['ভর্তি সম্পন্ন','green'],pending:['অনুমোদনের অপেক্ষায়','warn'],rejected:['প্রত্যাখ্যাত','red'],revoked:['অ্যাক্সেস বাতিল','red']}[s] || ['—','gray']);

/* ---------- PAGES ---------- */
const PAGES = {};

PAGES.notfound = async () => ({html:`<div class="container page">${emptyBox('fa-compass','পেজটি খুঁজে পাওয়া যায়নি।','<p style="margin-top:14px"><a class="btn" href="#/home">হোমে ফিরুন</a></p>')}</div>`});

PAGES.home = async () => {
  const [courses, notices] = await Promise.all([getCourses(), getNotices()]);
  const H = {...DEF_HOME, ...S.home}; const sec = H.sections || {}; const on = k => sec[k] !== false;
  const ben = Array.isArray(H.benefits) ? H.benefits : toArr(H.benefits);
  const tes = Array.isArray(H.testimonials) ? H.testimonials : toArr(H.testimonials);
  const fids = Object.keys(H.featuredIds||{}), pids = Object.keys(H.popularIds||{});
  const featured = fids.length ? courses.filter(c=>fids.includes(c.id)) : courses.slice(0,3);
  const popular = courses.filter(c=>pids.includes(c.id));
  const T = S.teacher, B = S.branding;
  const imp = notices.slice(0,3);
  const html = `
  <section class="hero"><div class="container hero-in"><div><span class="tag"><i class="fa-solid fa-star"></i> ${esc(siteName())}</span><h1>${esc(H.heroTitle)}</h1><p>${esc(H.heroDesc)}</p><div class="hero-btns"><a class="btn gold" href="#/courses"><i class="fa-solid fa-book-open"></i> কোর্স দেখুন</a>${S.user?'<a class="btn out" style="color:#fff;border-color:#fff" href="#/dashboard">ড্যাশবোর্ড</a>':'<a class="btn out" style="color:#fff;border-color:#fff" href="#/register">ফ্রি রেজিস্টার করুন</a>'}</div><div class="hero-stats"><div><b>${courses.length}</b>প্রকাশিত কোর্স</div><div><b>${notices.length}</b>নোটিশ</div></div></div><div class="hero-img">${img(H.heroImage,'Hero')}</div></div></section>
  <div class="container">
  ${on('intro')?`<section class="sec"><div class="card" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><img src="${esc(logo())}" style="height:70px" alt="" onerror="this.onerror=null;this.src=DEFAULT_LOGO"><div style="flex:1;min-width:240px"><h2 style="font-size:22px;margin-bottom:6px">আমাদের সম্পর্কে</h2><p class="muted">${esc(H.intro)}</p></div></div></section>`:''}
  ${on('featured')?`<section class="sec"><div class="sec-h"><div><h2>ফিচার্ড কোর্স</h2><p>আমাদের নির্বাচিত কোর্সসমূহ</p></div><a class="btn sm ghost" href="#/courses">সব কোর্স</a></div>${featured.length?`<div class="grid g3">${featured.map(c=>courseCard(c)).join('')}</div>`:emptyBox('fa-book-open','এখনো কোনো কোর্স প্রকাশ করা হয়নি।')}</section>`:''}
  ${on('popular')&&popular.length?`<section class="sec"><div class="sec-h"><div><h2>জনপ্রিয় কোর্স</h2><p>শিক্ষার্থীদের পছন্দের কোর্স</p></div></div><div class="grid g3">${popular.map(c=>courseCard(c)).join('')}</div></section>`:''}
  ${on('benefits')&&ben.length?`<section class="sec"><div class="sec-h"><div><h2>কেন Always Education BD?</h2><p>শেখার সম্পূর্ণ সুবিধা এক জায়গায়</p></div></div><div class="grid g4">${ben.map(b=>`<div class="card benefit"><div class="ic"><i class="fa-solid ${esc((b.icon||'fa-star').replace(/[^a-z0-9-]/gi,''))}"></i></div><h3 style="font-size:16px">${esc(b.title)}</h3><p class="muted" style="font-size:14px">${esc(b.text)}</p></div>`).join('')}</div></section>`:''}
  ${on('teacher')&&(T.name||H.teacherIntro)?`<section class="sec"><div class="sec-h"><div><h2>শিক্ষক পরিচিতি</h2></div><a class="btn sm ghost" href="#/teacher">পূর্ণ প্রোফাইল</a></div><div class="card row" style="gap:22px">${img(T.photo,T.name,'').replace('<img','<img style="width:120px;height:120px;border-radius:50%;object-fit:cover"')}<div style="flex:1;min-width:240px"><h3>${esc(T.name||'')}</h3><p class="muted">${esc(H.teacherIntro||T.intro||'')}</p></div></div></section>`:''}
  ${on('testimonials')&&tes.length?`<section class="sec"><div class="sec-h"><div><h2>শিক্ষার্থীদের মতামত</h2></div></div><div class="grid g3">${tes.map(t=>`<div class="card quote"><i class="fa-solid fa-quote-left"></i><p style="margin:8px 0 12px">${esc(t.text)}</p><b>${esc(t.name)}</b><div class="muted" style="font-size:13px">${esc(t.role||'')}</div></div>`).join('')}</div></section>`:''}
  ${on('notices')?`<section class="sec"><div class="sec-h"><div><h2>সর্বশেষ নোটিশ</h2></div><a class="btn sm ghost" href="#/notices">সব নোটিশ</a></div>${imp.length?`<div class="grid">${imp.map(noticeCard).join('')}</div>`:emptyBox('fa-bell-slash','কোনো নোটিশ নেই।')}</section>`:''}
  ${on('contact')?`<section class="sec"><div class="card" style="background:linear-gradient(135deg,var(--navy),var(--green));color:#fff"><div class="row sp"><div><h2 style="color:#fff">যোগাযোগ করুন</h2><p style="color:#dbe7f3;margin-top:6px">ভর্তি বা কোর্স সম্পর্কে জানতে আমাদের সাথে কথা বলুন।</p><p style="margin-top:8px">${B.phone?`<i class="fa-solid fa-phone"></i> ${esc(B.phone)} &nbsp; `:''}${B.email?`<i class="fa-solid fa-envelope"></i> ${esc(B.email)}`:''}</p></div><a class="btn gold" href="#/contact">মেসেজ পাঠান</a></div></div></section>`:''}
  </div>`;
  return {html};
};

function noticeCard(n){
  const d = new Date(n.date||n.createdAt||Date.now());
  return `<div class="card notice ${n.important?'imp':''}"><div class="nd">${d.getDate()}<small>${d.toLocaleDateString('bn-BD',{month:'short'})}</small></div><div style="flex:1"><div class="row" style="gap:8px;margin-bottom:4px"><h3 style="font-size:16px">${esc(n.title)}</h3>${n.important?'<span class="badge gold"><i class="fa-solid fa-star"></i> গুরুত্বপূর্ণ</span>':''}${n.category?`<span class="badge">${esc(n.category)}</span>`:''}</div><p class="muted" style="font-size:14px;white-space:pre-line">${esc(n.description||'')}</p><div class="muted" style="font-size:12px;margin-top:6px"><i class="fa-regular fa-calendar"></i> ${fmtDate(n.date||n.createdAt)}</div></div></div>`;
}

PAGES.courses = async () => {
  const [courses, enr] = await Promise.all([getCourses(), myEnrollments()]);
  const cats = [...new Set(courses.map(c=>c.category).filter(Boolean))];
  const html = `<div class="container page"><div class="sec-h"><div><h2>সকল কোর্স</h2><p>পছন্দের কোর্স খুঁজে নিন</p></div></div>
  <div class="filters"><div class="field" style="margin:0"><input id="fq" placeholder="কোর্স খুঁজুন…" type="search"></div><div class="field" style="margin:0"><select id="fc"><option value="">সব ক্যাটাগরি</option>${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div><div class="field" style="margin:0"><select id="ft"><option value="">ফ্রি ও পেইড</option><option value="free">ফ্রি</option><option value="paid">পেইড</option></select></div></div>
  <div id="cgrid" class="grid g3"></div></div>`;
  const after = () => {
    const draw = () => {
      const q = $('#fq').value.trim().toLowerCase(), c = $('#fc').value, t = $('#ft').value;
      const list = courses.filter(x => (!q || (x.title+' '+(x.description||'')+' '+(x.teacher||'')).toLowerCase().includes(q)) && (!c || x.category===c) && (!t || x.type===t));
      $('#cgrid').innerHTML = list.length ? list.map(x=>courseCard(x,enr)).join('') : `<div style="grid-column:1/-1">${emptyBox('fa-magnifying-glass','কোনো কোর্স পাওয়া যায়নি।')}</div>`;
    };
    ['fq','fc','ft'].forEach(i => $('#'+i).addEventListener('input', draw)); draw();
  };
  return {html, after};
};

PAGES.course = async ([id]) => {
  const course = (await getCourses()).find(c=>c.id===id);
  if(!course) return {html:`<div class="container page">${emptyBox('fa-book','কোর্সটি পাওয়া যায়নি বা প্রকাশিত নয়।','<p style="margin-top:14px"><a class="btn" href="#/courses">কোর্স তালিকা</a></p>')}</div>`};
  const [chs, lss, enr] = await Promise.all([getChapters(id), getLessons(id), myEnrollments()]);
  const e = enr[id]; const st = e && e.status; const av = AV[course.available||'open']||AV.open;
  const lessons = lss.filter(l=>l.visible!==false);
  const groups = chs.map(ch => ({ch, ls:lessons.filter(l=>l.chapterId===ch.id)})); const orphan = lessons.filter(l=>!chs.some(c=>c.id===l.chapterId));
  if(orphan.length) groups.push({ch:{title:'অন্যান্য লেসন'}, ls:orphan});
  const locked = st!=='approved';
  const curr = groups.length ? groups.map(g=>`<div class="curr-ch"><h4><i class="fa-solid fa-folder-open" style="color:var(--gold)"></i> ${esc(g.ch.title)} <span class="muted" style="font-weight:400;font-size:13px">(${g.ls.length} লেসন)</span></h4>${g.ls.map(l=>`<div class="curr-l"><i class="fa-solid ${locked?'fa-lock':'fa-circle-play'}"></i><span>${esc(l.title)}</span></div>`).join('')||'<div class="curr-l muted">কোনো লেসন নেই</div>'}</div>`).join('') : emptyBox('fa-list','কারিকুলাম শীঘ্রই যুক্ত করা হবে।');
  let action;
  if(st==='approved') action = `<a class="btn green block" href="#/learn/${esc(id)}"><i class="fa-solid fa-play"></i> কোর্স শুরু করুন</a>`;
  else if(st==='pending') action = `<div class="badge warn" style="padding:10px 14px;width:100%;justify-content:center"><i class="fa-solid fa-hourglass-half"></i> অনুমোদনের অপেক্ষায়</div>`;
  else if(st==='revoked') action = `<div class="badge red" style="padding:10px 14px;width:100%;justify-content:center">অ্যাক্সেস বাতিল — যোগাযোগ করুন</div>`;
  else if(course.available==='closed') action = `<button class="btn block" disabled>ভর্তি বন্ধ</button>`;
  else if(course.available==='upcoming') action = `<button class="btn block" disabled>শীঘ্রই আসছে</button>`;
  else action = `<button class="btn ${course.type==='paid'?'gold':'green'} block" data-act="enroll" data-id="${esc(id)}"><i class="fa-solid fa-user-plus"></i> ${course.type==='paid'?(st==='rejected'?'আবার আবেদন করুন':'এনরোলমেন্ট রিকোয়েস্ট'):'ফ্রি এনরোল করুন'}</button>${st==='rejected'?'<p class="muted" style="font-size:13px;margin-top:8px">আপনার আগের আবেদনটি প্রত্যাখ্যাত হয়েছে।</p>':''}`;
  const T = S.teacher;
  const html = `<div class="container page"><a href="#/courses" class="muted"><i class="fa-solid fa-arrow-left"></i> সব কোর্স</a>
  <div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:14px;align-items:start" id="cdgrid"><div>
   <div class="card" style="padding:0;overflow:hidden"><div class="thumb" style="aspect-ratio:16/8">${img(course.thumb,course.title)}</div><div style="padding:20px"><div class="row" style="gap:8px;margin-bottom:8px"><span class="badge">${esc(course.category||'কোর্স')}</span><span class="badge ${av[1]}">${av[0]}</span></div><h1 style="font-size:26px">${esc(course.title)}</h1><p style="margin-top:10px;white-space:pre-line">${esc(course.description||'')}</p></div></div>
   <div class="sec" style="margin-top:24px"><div class="sec-h"><h2>কোর্স কারিকুলাম</h2></div>${curr}</div></div>
   <aside class="card" style="position:sticky;top:80px"><div class="price ${course.type==='paid'?'':'free'}" style="font-size:30px">${priceTxt(course)}</div><div class="meta" style="margin:12px 0;flex-direction:column;gap:8px"><span><i class="fa-solid fa-chalkboard-user"></i>শিক্ষক: ${esc(course.teacher||T.name||'—')}</span><span><i class="fa-solid fa-circle-play"></i>${lessons.length} টি লেসন</span><span><i class="fa-solid fa-layer-group"></i>${chs.length} টি চ্যাপ্টার</span>${course.duration?`<span><i class="fa-regular fa-clock"></i>সময়কাল: ${esc(course.duration)}</span>`:''}</div>${st?`<p style="margin-bottom:10px">স্ট্যাটাস: <span class="badge ${enrBadge(st)[1]}">${enrBadge(st)[0]}</span></p>`:''}${action}</aside></div></div>
  <style>@media(max-width:860px){#cdgrid{grid-template-columns:1fr!important}}</style>`;
  return {html};
};

/* ----- Enrollment ----- */
async function enroll(id){
  if(!S.user){ S.redirect = '#/course/'+id; location.hash = '#/login'; return; }
  const course = (await getCourses()).find(c=>c.id===id); if(!course) return;
  if(course.type==='paid') return openPay(course);
  if(!await confirmBox(`"${course.title}" কোর্সে ফ্রি এনরোল করবেন?`, 'এনরোল করুন')) return;
  try {
    await db.ref(`enrollments/${S.user.uid}/${id}`).set({courseId:id,courseTitle:course.title,studentName:S.profile.name,status:'approved',paymentStatus:'free',createdAt:TS});
    pushNotification('enrollment','ফ্রি কোর্সে এনরোলমেন্ট',`${S.profile.name} — ${course.title}`).catch(()=>{});
    toast('এনরোলমেন্ট সফল হয়েছে!','success'); router();
  } catch(e){ toast(dbErr(e),'error'); }
}
function openPay(course){
  const P = S.branding.payment || {};
  const methods = [['bKash',P.bkash],['Nagad',P.nagad],['Rocket',P.rocket],['Bank',P.bank]].filter(m=>m[1]);
  S.payCourse = course;
  openModal(`<h3>পেইড কোর্সে এনরোলমেন্ট</h3><p style="margin-bottom:10px"><b>${esc(course.title)}</b> — <span class="price">${priceTxt(course)}</span></p>
  ${methods.length?`<div class="card" style="background:#f1f6fb;box-shadow:none;margin-bottom:14px;padding:14px"><b>পেমেন্ট তথ্য</b>${methods.map(m=>`<div style="margin-top:6px"><span class="badge gold">${m[0]}</span> ${esc(m[1])}</div>`).join('')}${P.note?`<p class="muted" style="font-size:13px;margin-top:8px">${esc(P.note)}</p>`:''}</div>`:`<p class="badge warn" style="margin-bottom:12px">পেমেন্ট তথ্য এখনো সেট করা হয়নি — অনুগ্রহ করে যোগাযোগ করুন।</p>`}
  <p class="muted" style="font-size:13px;margin-bottom:12px">টাকা পাঠানোর পর নিচে Transaction ID দিন। অ্যাডমিন যাচাই করে অনুমোদন দিলে কোর্স আনলক হবে। কখনো পিন বা পাসওয়ার্ড দেবেন না।</p>
  <form data-form="pay" novalidate><div class="field"><label>পেমেন্ট মাধ্যম</label><select name="method">${(methods.length?methods.map(m=>m[0]):['bKash','Nagad','Rocket','Bank']).map(m=>`<option>${m}</option>`).join('')}</select><div class="err"></div></div>${fld('যে নম্বর থেকে পাঠিয়েছেন','sender','tel','01XXXXXXXXX')}${fld('Transaction ID','trx','text','যেমন: 8N7A6D5EE7')}<div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn green" type="submit">জমা দিন</button></div></form>`);
}
FORMS = {};
FORMS.pay = async (f) => {
  const c = S.payCourse, d = Object.fromEntries(new FormData(f)); clearErr(f); let bad = false;
  const trx = (d.trx||'').trim().toUpperCase().replace(/\s/g,'');
  if(!isPhone(d.sender||'')){ setErr(f,'sender','সঠিক মোবাইল নম্বর দিন'); bad=true; }
  if(!/^[A-Z0-9]{6,20}$/.test(trx)){ setErr(f,'trx','৬-২০ অক্ষরের (ইংরেজি অক্ষর/সংখ্যা) Transaction ID দিন'); bad=true; }
  if(bad) return;
  const btn = $('button[type=submit]',f); btnLoading(btn,true);
  try {
    const uid = S.user.uid, pid = db.ref('payments').push().key, nid = db.ref('notifications').push().key, up = {};
    up[`trxIds/${trx}`] = uid;
    up[`payments/${pid}`] = {uid,studentName:S.profile.name,studentEmail:S.user.email,courseId:c.id,courseTitle:c.title,amount:Number(c.price||0),method:d.method,senderNumber:d.sender.trim(),trxId:trx,status:'pending',createdAt:TS};
    up[`enrollments/${uid}/${c.id}`] = {courseId:c.id,courseTitle:c.title,studentName:S.profile.name,status:'pending',paymentStatus:'submitted',paymentId:pid,createdAt:TS};
    up[`notifications/${nid}`] = {type:'payment',title:'নতুন পেমেন্ট যাচাইয়ের অনুরোধ',text:`${S.profile.name} — ${c.title} (TrxID: ${trx})`,link:'payments',read:false,createdAt:TS};
    await db.ref().update(up);
    closeModal(); toast('অনুরোধ জমা হয়েছে। অ্যাডমিনের অনুমোদনের অপেক্ষা করুন।','success'); router();
  } catch(e){ toast(e.code==='PERMISSION_DENIED' ? 'অনুরোধ জমা হয়নি — এই Transaction ID আগে ব্যবহার হয়েছে অথবা অনুমতি নেই।' : dbErr(e),'error'); }
  finally { btnLoading(btn,false); }
};

/* ----- progress helpers ----- */
async function loadMy(){
  const [enr, prog, courses] = await Promise.all([get('enrollments/'+S.user.uid), get('studentProgress/'+S.user.uid), getCourses()]);
  const list = await Promise.all(Object.entries(enr||{}).map(async ([cid,e]) => {
    const course = courses.find(c=>c.id===cid) || null; let total=0, done=0;
    const comp = (prog&&prog[cid]&&prog[cid].completed) || {};
    if(e.status==='approved' && course){ const ls = (await getLessons(cid)).filter(l=>l.visible!==false); total = ls.length; done = ls.filter(l=>comp[l.id]).length; }
    return {cid,e,course,total,done,pct:total?Math.round(done/total*100):0,last:prog&&prog[cid]?prog[cid].last:null};
  }));
  return list.sort((a,b)=>(b.e.createdAt||0)-(a.e.createdAt||0));
}
function myCourseCard(m){
  const c = m.course || {title:m.e.courseTitle||'কোর্স'}; const b = enrBadge(m.e.status);
  return `<article class="card course"><div class="thumb">${img(c.thumb,c.title)}<span class="badge r ${b[1]}">${b[0]}</span></div><div class="course-b"><h3>${esc(c.title)}</h3>${m.e.status==='approved'?`<div class="bar"><i style="width:${m.pct}%"></i></div><div class="meta"><span>${m.done}/${m.total} লেসন সম্পন্ন</span><span>${m.pct}%</span></div>`:''}<div class="course-f">${m.e.status==='approved'?`<a class="btn sm green" href="#/learn/${esc(m.cid)}${m.last?'/'+esc(m.last):''}"><i class="fa-solid fa-play"></i> ${m.done?'চালিয়ে যান':'শুরু করুন'}</a>`:`<a class="btn sm ghost" href="#/course/${esc(m.cid)}">বিস্তারিত</a>`}<span class="muted" style="font-size:12px">${fmtDate(m.e.createdAt)}</span></div></div></article>`;
}

PAGES['my-courses'] = async () => {
  const list = await loadMy();
  return {html:`<div class="container page"><div class="sec-h"><div><h2>আমার কোর্স</h2><p>আপনার এনরোল করা সকল কোর্স</p></div><a class="btn sm ghost" href="#/courses">নতুন কোর্স</a></div>${list.length?`<div class="grid g3">${list.map(myCourseCard).join('')}</div>`:emptyBox('fa-graduation-cap','আপনি এখনো কোনো কোর্সে এনরোল করেননি।','<p style="margin-top:14px"><a class="btn" href="#/courses">কোর্স দেখুন</a></p>')}</div>`};
};

/* ----- Learning page ----- */
PAGES.learn = async ([cid, lid]) => {
  const uid = S.user.uid;
  const [courses, enr] = await Promise.all([getCourses(), myEnrollments()]);
  const course = courses.find(c=>c.id===cid), e = enr[cid];
  if(!course || !e || e.status!=='approved'){ toast('এই কোর্সে আপনার অ্যাক্সেস নেই।','error'); goReplace('#/course/'+cid); return {html:''}; }
  const [chs, lss, vids, prog] = await Promise.all([getChapters(cid), getLessons(cid), get('lessonVideos/'+cid), get('studentProgress/'+uid+'/'+cid)]);
  const lessons = [];
  chs.forEach(ch => lss.filter(l=>l.chapterId===ch.id && l.visible!==false).forEach(l=>lessons.push({...l,chTitle:ch.title})));
  lss.filter(l=>l.visible!==false && !chs.some(c=>c.id===l.chapterId)).forEach(l=>lessons.push({...l,chTitle:'অন্যান্য'}));
  if(!lessons.length) return {html:`<div class="container page"><a href="#/my-courses" class="muted"><i class="fa-solid fa-arrow-left"></i> আমার কোর্স</a><h2 style="margin:10px 0">${esc(course.title)}</h2>${emptyBox('fa-video','এই কোর্সে এখনো কোনো লেসন যুক্ত হয়নি।')}</div>`};
  const comp = {...((prog&&prog.completed)||{})};
  let idx = lessons.findIndex(l=>l.id===(lid||(prog&&prog.last))); if(idx<0) idx = Math.max(0, lessons.findIndex(l=>!comp[l.id]));
  const cur = lessons[idx], total = lessons.length;
  const doneCount = () => lessons.filter(l=>comp[l.id]).length;
  let lastGrp = null;
  const list = lessons.map((l,i) => { const h = l.chTitle!==lastGrp ? `<div class="lgrp">${esc(l.chTitle)}</div>` : ''; lastGrp = l.chTitle;
    return `${h}<a class="litem ${i===idx?'cur':''} ${comp[l.id]?'done':''}" data-lid="${esc(l.id)}" href="#/learn/${esc(cid)}/${esc(l.id)}"><span class="ck"><i class="fa-solid fa-check"></i></span><span>${esc(l.title)}</span></a>`; }).join('');
  db.ref(`studentProgress/${uid}/${cid}`).update({last:cur.id,updatedAt:TS}).catch(()=>{});
  const pct = () => Math.round(doneCount()/total*100);
  const html = `<div class="container page"><a href="#/my-courses" class="muted"><i class="fa-solid fa-arrow-left"></i> আমার কোর্স</a><div class="row sp" style="margin:8px 0 14px"><h2 style="font-size:21px">${esc(course.title)}</h2><div style="min-width:200px"><div class="row sp muted" style="font-size:13px"><span id="pTxt">${doneCount()}/${total} সম্পন্ন</span><b id="pPct">${pct()}%</b></div><div class="bar"><i id="pBar" style="width:${pct()}%"></i></div></div></div>
  <div class="learn"><div><div class="player">${videoHtml(vids&&vids[cur.id])}</div><div class="card" style="margin-top:14px"><span class="badge">${esc(cur.chTitle)}</span><h3 style="margin:8px 0;font-size:19px">${esc(cur.title)}</h3><p class="muted" style="white-space:pre-line">${esc(cur.description||'')}</p><div class="row sp" style="margin-top:16px"><div class="row"><a class="btn ghost ${idx===0?'hide':''}" href="#/learn/${esc(cid)}/${idx>0?esc(lessons[idx-1].id):''}"><i class="fa-solid fa-backward-step"></i> আগের</a><a class="btn ghost ${idx===total-1?'hide':''}" href="#/learn/${esc(cid)}/${idx<total-1?esc(lessons[idx+1].id):''}">পরের <i class="fa-solid fa-forward-step"></i></a></div><button class="btn ${comp[cur.id]?'out':'green'}" id="doneBtn"><i class="fa-solid fa-check"></i> <span>${comp[cur.id]?'সম্পন্ন (বাতিল করুন)':'সম্পন্ন চিহ্নিত করুন'}</span></button></div></div></div>
  <aside class="card lessons">${list}</aside></div></div>`;
  const after = () => {
    $('#doneBtn').onclick = async () => {
      const b = $('#doneBtn'); btnLoading(b,true); const was = !!comp[cur.id];
      try {
        await db.ref(`studentProgress/${uid}/${cid}`).update({['completed/'+cur.id]: was?null:true, last:cur.id, updatedAt:TS});
        if(was) delete comp[cur.id]; else comp[cur.id] = true;
        $('#pTxt').textContent = `${doneCount()}/${total} সম্পন্ন`; $('#pPct').textContent = pct()+'%'; $('#pBar').style.width = pct()+'%';
        $(`.litem[data-lid="${cur.id}"]`)?.classList.toggle('done', !was);
        b.className = 'btn '+(!was?'out':'green'); $('span',b).textContent = !was?'সম্পন্ন (বাতিল করুন)':'সম্পন্ন চিহ্নিত করুন';
        toast(!was?'লেসন সম্পন্ন হিসেবে চিহ্নিত হয়েছে':'চিহ্ন সরানো হয়েছে','success');
        if(!was && idx<total-1) setTimeout(()=>{ location.hash = `#/learn/${cid}/${lessons[idx+1].id}`; }, 900);
      } catch(e){ toast(dbErr(e),'error'); }
      finally { btnLoading(b,false); }
    };
  };
  return {html, after};
};

/* ----- Study materials ----- */
PAGES.materials = async () => {
  const [mats, my] = await Promise.all([cached('materials', async()=>(await getPublished('studyMaterials')).sort(byNew)), loadMy()]);
  const okIds = new Set(my.filter(m=>m.e.status==='approved').map(m=>m.cid));
  const mine = mats.filter(m => !m.courseId || m.courseId==='all' || okIds.has(m.courseId));
  const courses = my.filter(m=>m.e.status==='approved').map(m=>m.course).filter(Boolean);
  const TI = {pdf:'fa-file-pdf',note:'fa-note-sticky',worksheet:'fa-table-list',guide:'fa-book',link:'fa-link'};
  const TL = {pdf:'PDF নোট',note:'চ্যাপ্টার নোট',worksheet:'ওয়ার্কশিট',guide:'স্টাডি গাইড',link:'বাহ্যিক রিসোর্স'};
  const html = `<div class="container page"><div class="sec-h"><div><h2>স্টাডি ম্যাটেরিয়াল</h2><p>নোট, ওয়ার্কশিট ও রিসোর্স</p></div></div><div class="filters"><div class="field" style="margin:0"><input id="mq" type="search" placeholder="খুঁজুন…"></div><div class="field" style="margin:0"><select id="mc"><option value="">সব কোর্স</option><option value="all">সবার জন্য</option>${courses.map(c=>`<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</select></div><div class="field" style="margin:0"><select id="mt"><option value="">সব ধরন</option>${Object.entries(TL).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div></div><div id="mgrid" class="grid g3"></div></div>`;
  const after = () => {
    const draw = () => {
      const q=$('#mq').value.toLowerCase(), c=$('#mc').value, t=$('#mt').value;
      const l = mine.filter(m => (!q||(m.title+' '+(m.description||'')+' '+(m.chapter||'')).toLowerCase().includes(q)) && (!c||(m.courseId||'all')===c) && (!t||m.type===t));
      $('#mgrid').innerHTML = l.length ? l.map(m=>`<div class="card"><div class="row" style="gap:12px;align-items:flex-start"><div class="ic stat" style="flex:none"><span class="ic" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:#eaf3fb;color:var(--navy);font-size:20px"><i class="fa-solid ${TI[m.type]||'fa-file'}"></i></span></div><div style="flex:1"><h3 style="font-size:16px">${esc(m.title)}</h3><div class="row" style="gap:6px;margin:4px 0"><span class="badge">${TL[m.type]||'ফাইল'}</span>${m.chapter?`<span class="badge gray">${esc(m.chapter)}</span>`:''}</div><p class="muted" style="font-size:13.5px">${esc(m.description||'')}</p></div></div><a class="btn sm green block" style="margin-top:12px" href="${esc(safeUrl(m.url)||'javascript:void(0)')}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-download"></i> ডাউনলোড / খুলুন</a></div>`).join('') : `<div style="grid-column:1/-1">${emptyBox('fa-folder-open','কোনো ম্যাটেরিয়াল পাওয়া যায়নি।')}</div>`;
    };
    ['mq','mc','mt'].forEach(i=>$('#'+i).addEventListener('input',draw)); draw();
  };
  return {html, after};
};

/* ----- Notices / Teacher / Contact ----- */
PAGES.notices = async () => {
  const ns = await getNotices(); const cats = [...new Set(ns.map(n=>n.category).filter(Boolean))];
  const html = `<div class="container page"><div class="sec-h"><div><h2>নোটিশ বোর্ড</h2><p>সর্বশেষ ঘোষণা ও আপডেট</p></div></div><div class="tabs" id="ntabs"><button class="tab on" data-c="">সব</button>${cats.map(c=>`<button class="tab" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div><div id="nlist" class="grid"></div></div>`;
  const after = () => {
    let cat = '';
    const draw = () => { const l = ns.filter(n=>!cat||n.category===cat).sort((a,b)=>(b.important?1:0)-(a.important?1:0)||byNew(a,b)); $('#nlist').innerHTML = l.length?l.map(noticeCard).join(''):emptyBox('fa-bell-slash','কোনো নোটিশ নেই।'); };
    $$('#ntabs .tab').forEach(t=>t.onclick=()=>{ $$('#ntabs .tab').forEach(x=>x.classList.remove('on')); t.classList.add('on'); cat=t.dataset.c; draw(); }); draw();
  };
  return {html, after};
};

PAGES.teacher = async () => {
  const T = S.teacher;
  if(!T || !T.name) return {html:`<div class="container page">${emptyBox('fa-chalkboard-user','শিক্ষকের প্রোফাইল শীঘ্রই যুক্ত করা হবে।')}</div>`};
  const social = [['facebook','fa-facebook-f','Facebook'],['youtube','fa-youtube','YouTube'],['telegram','fa-telegram','Telegram'],['linkedin','fa-linkedin-in','LinkedIn']].filter(([k])=>safeUrl(T[k]));
  const wa = (T.whatsapp||'').replace(/\D/g,'');
  const html = `<div class="container page"><div class="card" style="padding:0;overflow:hidden"><div style="background:linear-gradient(135deg,var(--navy),var(--green));height:120px"></div><div style="padding:0 24px 24px"><div class="row" style="align-items:flex-end;margin-top:-60px;gap:20px">${img(T.photo,T.name).replace('<img','<img style="width:130px;height:130px;border-radius:50%;object-fit:cover;border:5px solid #fff;background:#fff"')}<div><h1 style="font-size:26px">${esc(T.name)}</h1><p class="muted">${esc(T.title||'প্রতিষ্ঠাতা ও প্রধান শিক্ষক')}</p></div></div><p style="margin-top:18px;white-space:pre-line">${esc(T.intro||'')}</p>
  <div class="grid g3" style="margin-top:20px">${T.qualifications?`<div class="card" style="box-shadow:none"><h3 style="font-size:16px"><i class="fa-solid fa-graduation-cap" style="color:var(--green)"></i> শিক্ষাগত যোগ্যতা</h3><p class="muted" style="white-space:pre-line;margin-top:6px">${esc(T.qualifications)}</p></div>`:''}${T.experience?`<div class="card" style="box-shadow:none"><h3 style="font-size:16px"><i class="fa-solid fa-award" style="color:var(--green)"></i> শিক্ষকতার অভিজ্ঞতা</h3><p class="muted" style="white-space:pre-line;margin-top:6px">${esc(T.experience)}</p></div>`:''}${T.subjects?`<div class="card" style="box-shadow:none"><h3 style="font-size:16px"><i class="fa-solid fa-book" style="color:var(--green)"></i> পাঠদানের বিষয়</h3><div class="row" style="gap:6px;margin-top:8px">${String(T.subjects).split(',').map(s=>`<span class="badge">${esc(s.trim())}</span>`).join('')}</div></div>`:''}</div>
  <div class="row" style="margin-top:20px">${social.map(([k,i,n])=>`<a class="btn sm ghost" target="_blank" rel="noopener noreferrer" href="${esc(safeUrl(T[k]))}"><i class="fa-brands ${i}"></i> ${n}</a>`).join('')}${wa?`<a class="btn sm green" target="_blank" rel="noopener noreferrer" href="https://wa.me/${wa}"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>`:''}${T.email?`<a class="btn sm" href="mailto:${esc(T.email)}"><i class="fa-solid fa-envelope"></i> ইমেইল</a>`:''}${T.phone?`<a class="btn sm out" href="tel:${esc(T.phone)}"><i class="fa-solid fa-phone"></i> ${esc(T.phone)}</a>`:''}</div></div></div></div>`;
  return {html};
};

PAGES.contact = async () => {
  const B = S.branding, wa = (B.whatsapp||'').replace(/\D/g,'');
  const html = `<div class="container page"><div class="sec-h"><div><h2>যোগাযোগ ও সাপোর্ট</h2><p>আপনার প্রশ্ন বা সমস্যা আমাদের জানান</p></div></div><div class="grid" style="grid-template-columns:1.3fr 1fr;align-items:start" id="ctgrid"><form class="card" data-form="contact" novalidate>${fld('আপনার নাম','name','text','নাম লিখুন',`value="${esc(S.profile?.name||'')}"`)}${fld('ইমেইল','email','email','example@mail.com',`value="${esc(S.user?.email||'')}"`)}${fld('বিষয়','subject','text','বিষয় লিখুন')}<div class="field"><label>মেসেজ</label><textarea name="message" placeholder="আপনার মেসেজ লিখুন…"></textarea><div class="err"></div></div><button class="btn green block" type="submit"><i class="fa-solid fa-paper-plane"></i> মেসেজ পাঠান</button></form>
  <div class="card"><h3 style="margin-bottom:12px">সরাসরি যোগাযোগ</h3><div class="grid">${wa?`<a class="btn green" target="_blank" rel="noopener noreferrer" href="https://wa.me/${wa}"><i class="fa-brands fa-whatsapp"></i> WhatsApp-এ মেসেজ করুন</a>`:''}${B.email?`<a class="btn" href="mailto:${esc(B.email)}"><i class="fa-solid fa-envelope"></i> ${esc(B.email)}</a>`:''}${B.phone?`<a class="btn out" href="tel:${esc(B.phone)}"><i class="fa-solid fa-phone"></i> ${esc(B.phone)}</a>`:''}${B.address?`<p class="muted"><i class="fa-solid fa-location-dot"></i> ${esc(B.address)}</p>`:''}${!wa&&!B.email&&!B.phone?'<p class="muted">যোগাযোগের তথ্য শীঘ্রই যুক্ত করা হবে।</p>':''}</div></div></div><style>@media(max-width:860px){#ctgrid{grid-template-columns:1fr!important}}</style></div>`;
  return {html};
};
FORMS.contact = async (f) => {
  const d = Object.fromEntries(new FormData(f)); clearErr(f); let bad=false;
  const name=(d.name||'').trim(), email=(d.email||'').trim(), subject=(d.subject||'').trim(), message=(d.message||'').trim();
  if(name.length<2){ setErr(f,'name','নাম লিখুন'); bad=true; }
  if(!isEmail(email)){ setErr(f,'email','সঠিক ইমেইল দিন'); bad=true; }
  if(subject.length<3){ setErr(f,'subject','বিষয় লিখুন'); bad=true; }
  if(message.length<10){ setErr(f,'message','কমপক্ষে ১০ অক্ষরের মেসেজ লিখুন'); bad=true; }
  if(bad) return;
  const btn = $('button[type=submit]',f); btnLoading(btn,true);
  try {
    const id = db.ref('contactMessages').push().key, nid = db.ref('notifications').push().key, up = {};
    up['contactMessages/'+id] = {name:name.slice(0,80),email:email.slice(0,120),subject:subject.slice(0,150),message:message.slice(0,2000),uid:S.user?S.user.uid:'',status:'new',createdAt:TS};
    up['notifications/'+nid] = {type:'contact',title:'নতুন যোগাযোগ বার্তা',text:`${name}: ${subject}`.slice(0,300),link:'messages',read:false,createdAt:TS};
    await db.ref().update(up);
    f.reset(); toast('আপনার মেসেজ সফলভাবে জমা হয়েছে।','success');
  } catch(e){ toast('মেসেজ পাঠানো যায়নি। '+dbErr(e),'error'); }
  finally { btnLoading(btn,false); }
};

/* ----- Auth pages ----- */
PAGES.login = async () => ({html:`<div class="container page"><div class="card auth-wrap center"><img class="logo" src="${esc(logo())}" alt="" onerror="this.onerror=null;this.src=DEFAULT_LOGO"><h2>লগইন করুন</h2><p class="muted" style="margin-bottom:18px">আপনার অ্যাকাউন্টে প্রবেশ করুন</p><form data-form="login" novalidate style="text-align:left">${fld('ইমেইল','email','email','example@mail.com','autocomplete="username"')}${fld('পাসওয়ার্ড','password','password','••••••••','autocomplete="current-password"')}<button class="btn block" type="submit"><i class="fa-solid fa-right-to-bracket"></i> লগইন</button></form>${googleBtn('Google দিয়ে লগইন করুন')}<p style="margin-top:14px"><a href="javascript:void(0)" data-act="forgot" style="color:var(--green);font-weight:600">পাসওয়ার্ড ভুলে গেছেন?</a></p><p class="muted" style="margin-top:8px">অ্যাকাউন্ট নেই? <a href="#/register" style="color:var(--navy);font-weight:700">রেজিস্টার করুন</a></p></div></div>`});
FORMS.login = async (f) => {
  const d = Object.fromEntries(new FormData(f)); clearErr(f); let bad=false;
  if(!isEmail((d.email||'').trim())){ setErr(f,'email','সঠিক ইমেইল দিন'); bad=true; }
  if(!d.password){ setErr(f,'password','পাসওয়ার্ড দিন'); bad=true; }
  if(bad) return;
  const btn = $('button[type=submit]',f); btnLoading(btn,true);
  try { await auth.signInWithEmailAndPassword(d.email.trim(), d.password); toast('লগইন সফল হয়েছে','success'); }
  catch(e){ toast(authErr(e),'error'); btnLoading(btn,false); }
};
PAGES.register = async () => ({html:`<div class="container page"><div class="card auth-wrap center"><img class="logo" src="${esc(logo())}" alt="" onerror="this.onerror=null;this.src=DEFAULT_LOGO"><h2>নতুন অ্যাকাউন্ট</h2><p class="muted" style="margin-bottom:18px">শিক্ষার্থী হিসেবে রেজিস্টার করুন</p><form data-form="register" novalidate style="text-align:left">${fld('পূর্ণ নাম','name','text','আপনার নাম','autocomplete="name"')}${fld('ইমেইল','email','email','example@mail.com','autocomplete="email"')}${fld('মোবাইল নম্বর','phone','tel','01XXXXXXXXX','autocomplete="tel"')}${fld('পাসওয়ার্ড','password','password','কমপক্ষে ৬ অক্ষর','autocomplete="new-password"')}${fld('পাসওয়ার্ড নিশ্চিত করুন','confirm','password','আবার লিখুন','autocomplete="new-password"')}<button class="btn green block" type="submit"><i class="fa-solid fa-user-plus"></i> রেজিস্টার করুন</button></form>${googleBtn('Google দিয়ে সাইন আপ করুন')}<p class="muted" style="margin-top:14px">আগেই অ্যাকাউন্ট আছে? <a href="#/login" style="color:var(--navy);font-weight:700">লগইন করুন</a></p></div></div>`});
FORMS.register = async (f) => {
  const d = Object.fromEntries(new FormData(f)); clearErr(f); let bad=false;
  const name=(d.name||'').trim(), email=(d.email||'').trim(), phone=(d.phone||'').trim().replace(/[\s-]/g,'');
  if(name.length<2){ setErr(f,'name','নাম লিখুন (কমপক্ষে ২ অক্ষর)'); bad=true; }
  if(!isEmail(email)){ setErr(f,'email','সঠিক ইমেইল দিন'); bad=true; }
  if(!isPhone(phone)){ setErr(f,'phone','সঠিক বাংলাদেশি মোবাইল নম্বর দিন'); bad=true; }
  if((d.password||'').length<6){ setErr(f,'password','পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে'); bad=true; }
  if(d.password!==d.confirm){ setErr(f,'confirm','পাসওয়ার্ড মিলছে না'); bad=true; }
  if(bad) return;
  const btn = $('button[type=submit]',f); btnLoading(btn,true); S.registering = true;
  try {
    const cred = await auth.createUserWithEmailAndPassword(email, d.password);
    await cred.user.updateProfile({displayName:name}).catch(()=>{});
    await createProfile(cred.user, {name, phone});
    S.registering = false; await afterAuth(cred.user);
    toast('রেজিস্ট্রেশন সফল হয়েছে! স্বাগতম।','success');
  } catch(e){
    S.registering = false; btnLoading(btn,false);
    toast(e.code && e.code.startsWith('auth/') ? authErr(e) : dbErr(e),'error');
  }
};
const googleBtn = label => `<div class="gdiv">অথবা</div><button type="button" class="btn google block" data-act="googleLogin"><i class="fa-brands fa-google"></i> ${label}</button>`;
async function createProfile(user, extra){
  await db.ref('users/'+user.uid).update({name:(extra.name||user.displayName||'শিক্ষার্থী').slice(0,80),email:user.email,phone:extra.phone||'',photo:safeUrl(user.photoURL)||'',role:'student',status:'active',createdAt:TS});
  pushNotification('registration','নতুন শিক্ষার্থী রেজিস্ট্রেশন',`${extra.name||user.displayName||''} (${user.email})`,'students').catch(()=>{});
}

/* ----- Dashboard ----- */
PAGES.dashboard = async () => {
  const uid = S.user.uid;
  const [my, notices, exams, results] = await Promise.all([loadMy(), getNotices(), getExams(), get('examResults/'+uid)]);
  const appr = my.filter(m=>m.e.status==='approved'), pend = my.filter(m=>m.e.status==='pending');
  const done = appr.reduce((s,m)=>s+m.done,0), tot = appr.reduce((s,m)=>s+m.total,0);
  const resArr = toArr(results).sort((a,b)=>(b.submittedAt||0)-(a.submittedAt||0));
  const doneIds = new Set(resArr.map(r=>r.id)), okIds = new Set(appr.map(m=>m.cid)), now = Date.now();
  const upcoming = exams.filter(x=>!doneIds.has(x.id) && (x.courseId==='all'||okIds.has(x.courseId)) && (!x.endAt||x.endAt>now)).sort((a,b)=>(a.startAt||0)-(b.startAt||0)).slice(0,3);
  const overall = tot?Math.round(done/tot*100):0;
  const html = `<div class="container page"><div class="card row" style="background:linear-gradient(135deg,var(--navy),var(--green));color:#fff;gap:16px">${avatar(S.profile,64)}<div style="flex:1"><div style="color:#dbe7f3;font-size:14px">স্বাগতম,</div><h2 style="color:#fff;font-size:22px">${esc(S.profile.name)}</h2></div><a class="btn gold sm" href="#/profile"><i class="fa-solid fa-pen"></i> প্রোফাইল</a></div>
  <div class="grid g4" style="margin:18px 0">${[['fa-graduation-cap','এনরোল করা কোর্স',appr.length],['fa-circle-check','সম্পন্ন লেসন',done],['fa-hourglass-half','বাকি লেসন',tot-done],['fa-chart-line','মোট অগ্রগতি',overall+'%']].map(s=>`<div class="card stat"><div class="ic"><i class="fa-solid ${s[0]}"></i></div><div><b>${s[2]}</b><span class="muted" style="font-size:13px">${s[1]}</span></div></div>`).join('')}</div>
  ${pend.length?`<div class="card" style="border-left:5px solid var(--warn);margin-bottom:18px"><b><i class="fa-solid fa-hourglass-half" style="color:var(--warn)"></i> ${pend.length}টি এনরোলমেন্ট অনুমোদনের অপেক্ষায় আছে</b></div>`:''}
  <div class="sec" style="margin-top:20px"><div class="sec-h"><h2>আমার কোর্স ও অগ্রগতি</h2><a class="btn sm ghost" href="#/my-courses">সব দেখুন</a></div>${appr.length?`<div class="grid g3">${appr.slice(0,3).map(myCourseCard).join('')}</div>`:emptyBox('fa-graduation-cap','এখনো কোনো কোর্সে এনরোল করেননি।','<p style="margin-top:14px"><a class="btn" href="#/courses">কোর্স দেখুন</a></p>')}</div>
  <div class="grid g3" style="align-items:start" id="dbgrid">
   <div><div class="sec-h"><h2 style="font-size:18px">সাম্প্রতিক নোটিশ</h2></div><div class="grid">${notices.slice(0,3).map(noticeCard).join('')||emptyBox('fa-bell-slash','কোনো নোটিশ নেই।')}</div></div>
   <div><div class="sec-h"><h2 style="font-size:18px">আসন্ন পরীক্ষা</h2><a class="btn sm ghost" href="#/exams">সব</a></div><div class="grid">${upcoming.map(x=>`<div class="card"><h3 style="font-size:16px">${esc(x.title)}</h3><div class="meta"><span><i class="fa-solid fa-book"></i>${esc(x.subject||'')}</span><span><i class="fa-regular fa-clock"></i>${x.duration} মিনিট</span></div><p class="muted" style="font-size:13px;margin:6px 0">${x.startAt>now?'শুরু: '+fmtDT(x.startAt):'এখনই দেওয়া যাবে'}</p><a class="btn sm green" href="#/exam/${esc(x.id)}">${x.startAt>now?'বিস্তারিত':'শুরু করুন'}</a></div>`).join('')||emptyBox('fa-pen-to-square','কোনো আসন্ন পরীক্ষা নেই।')}</div></div>
   <div><div class="sec-h"><h2 style="font-size:18px">সাম্প্রতিক ফলাফল</h2><a class="btn sm ghost" href="#/results">সব</a></div><div class="grid">${resArr.slice(0,3).map(r=>`<div class="card row sp"><div><h3 style="font-size:15px">${esc(r.title)}</h3><span class="muted" style="font-size:13px">${r.obtained}/${r.totalMarks} · ${fmtDate(r.submittedAt)}</span></div><span class="badge ${r.percentage>=50?'green':'red'}">${r.percentage}%</span></div>`).join('')||emptyBox('fa-square-poll-vertical','এখনো কোনো ফলাফল নেই।')}</div></div></div></div>
   <style>@media(max-width:1000px){#dbgrid{grid-template-columns:1fr!important}}</style>`;
  return {html};
};

/* ----- Profile ----- */
PAGES.profile = async () => {
  const my = await loadMy(), P = S.profile;
  const html = `<div class="container page"><div class="sec-h"><div><h2>আমার প্রোফাইল</h2></div></div><div class="grid" style="grid-template-columns:1fr 1.2fr;align-items:start" id="pfgrid"><div class="card center">${avatar(P,96).replace('class="avatar"','class="avatar" style="margin:0 auto 12px;width:96px;height:96px;font-size:36px"')}<h3>${esc(P.name)}</h3><p class="muted">${esc(S.user.email)}</p><div class="grid" style="margin-top:16px;text-align:left;gap:8px"><div class="row sp"><span class="muted">মোবাইল</span><b>${esc(P.phone||'—')}</b></div><div class="row sp"><span class="muted">রেজিস্ট্রেশনের তারিখ</span><b>${fmtDate(P.createdAt)}</b></div><div class="row sp"><span class="muted">অ্যাকাউন্ট</span><span class="badge ${P.status==='active'?'green':'red'}">${P.status==='active'?'সক্রিয়':'সীমিত'}</span></div></div></div>
  <form class="card" data-form="profile" novalidate><h3 style="margin-bottom:12px">প্রোফাইল সম্পাদনা</h3>${fld('নাম','name','text','',`value="${esc(P.name)}"`)}${fld('মোবাইল নম্বর','phone','tel','01XXXXXXXXX',`value="${esc(P.phone||'')}"`)}${fld('প্রোফাইল ছবির লিংক (URL)','photo','url','https://…',`value="${esc(P.photo||'')}"`)}<button class="btn green" type="submit"><i class="fa-solid fa-floppy-disk"></i> সংরক্ষণ করুন</button></form></div>
  <div class="sec"><div class="sec-h"><h2 style="font-size:20px">আমার এনরোল করা কোর্স</h2></div>${my.length?`<div class="grid g3">${my.map(myCourseCard).join('')}</div>`:emptyBox('fa-graduation-cap','কোনো কোর্স নেই।')}</div></div><style>@media(max-width:860px){#pfgrid{grid-template-columns:1fr!important}}</style>`;
  return {html};
};
FORMS.profile = async (f) => {
  const d = Object.fromEntries(new FormData(f)); clearErr(f); let bad=false;
  const name=(d.name||'').trim(), phone=(d.phone||'').trim().replace(/[\s-]/g,''), photo=(d.photo||'').trim();
  if(name.length<2){ setErr(f,'name','নাম লিখুন'); bad=true; }
  if(!isPhone(phone)){ setErr(f,'phone','সঠিক বাংলাদেশি মোবাইল নম্বর দিন'); bad=true; }
  if(photo && !safeUrl(photo)){ setErr(f,'photo','সঠিক http/https লিংক দিন'); bad=true; }
  if(bad) return;
  const btn = $('button[type=submit]',f); btnLoading(btn,true);
  try {
    await db.ref('users/'+S.user.uid).update({name:name.slice(0,80),phone,photo:photo?safeUrl(photo):''});
    S.profile = {...S.profile, name, phone, photo: photo?safeUrl(photo):''}; renderChrome(); toast('প্রোফাইল আপডেট হয়েছে','success'); router();
  } catch(e){ toast(dbErr(e),'error'); }
  finally { btnLoading(btn,false); }
};

/* ----- Exams ----- */
PAGES.exams = async () => {
  const [exams, results, enr] = await Promise.all([getExams(), S.user?get('examResults/'+S.user.uid):null, myEnrollments()]);
  const courses = await getCourses(); const now = Date.now();
  const html = `<div class="container page"><div class="sec-h"><div><h2>পরীক্ষা ও মডেল টেস্ট</h2><p>নিজেকে যাচাই করুন</p></div></div><div class="tabs" id="etabs"><button class="tab on" data-t="">সব</button><button class="tab" data-t="exam">পরীক্ষা</button><button class="tab" data-t="model">মডেল টেস্ট</button></div><div class="filters" style="grid-template-columns:1fr"><div class="field" style="margin:0"><input id="eq" type="search" placeholder="পরীক্ষা বা বিষয় খুঁজুন…"></div></div><div id="elist" class="grid g3"></div></div>`;
  const after = () => {
    let t = '';
    const draw = () => {
      const q = $('#eq').value.toLowerCase();
      const l = exams.filter(x=>(!t||(x.type||'exam')===t) && (!q||(x.title+' '+(x.subject||'')).toLowerCase().includes(q)));
      $('#elist').innerHTML = l.length ? l.map(x => {
        const r = results && results[x.id]; const req = x.courseId&&x.courseId!=='all'; const okEnr = !req || (enr[x.courseId]&&enr[x.courseId].status==='approved');
        const cName = req ? (courses.find(c=>c.id===x.courseId)?.title||'নির্দিষ্ট কোর্স') : '';
        let btn;
        if(r) btn = `<a class="btn sm ghost" href="#/results">ফলাফল দেখুন (${r.percentage}%)</a>`;
        else if(!S.user) btn = `<a class="btn sm" href="#/login">লগইন করুন</a>`;
        else if(!okEnr) btn = `<a class="btn sm gold" href="#/course/${esc(x.courseId)}">কোর্সে এনরোল করুন</a>`;
        else if(x.startAt>now) btn = `<button class="btn sm" disabled>শুরু: ${fmtDT(x.startAt)}</button>`;
        else if(x.endAt&&x.endAt<now) btn = `<button class="btn sm" disabled>সময় শেষ</button>`;
        else btn = `<a class="btn sm green" href="#/exam/${esc(x.id)}"><i class="fa-solid fa-play"></i> শুরু করুন</a>`;
        return `<article class="card"><div class="row sp" style="margin-bottom:6px"><span class="badge ${x.type==='model'?'gold':''}">${x.type==='model'?'মডেল টেস্ট':'পরীক্ষা'}</span>${r?'<span class="badge green">সম্পন্ন</span>':''}</div><h3 style="font-size:17px">${esc(x.title)}</h3><div class="meta" style="margin:8px 0"><span><i class="fa-solid fa-book"></i>${esc(x.subject||'—')}</span><span><i class="fa-solid fa-star"></i>${x.totalMarks||0} নম্বর</span><span><i class="fa-regular fa-clock"></i>${x.duration} মিনিট</span><span><i class="fa-solid fa-list-ol"></i>${x.questionCount||0} প্রশ্ন</span></div>${cName?`<p class="muted" style="font-size:12.5px;margin-bottom:8px"><i class="fa-solid fa-lock"></i> প্রয়োজন: ${esc(cName)}</p>`:''}${btn}</article>`;
      }).join('') : `<div style="grid-column:1/-1">${emptyBox('fa-pen-to-square','কোনো পরীক্ষা পাওয়া যায়নি।')}</div>`;
    };
    $$('#etabs .tab').forEach(b=>b.onclick=()=>{ $$('#etabs .tab').forEach(x=>x.classList.remove('on')); b.classList.add('on'); t=b.dataset.t; draw(); });
    $('#eq').addEventListener('input',draw); draw();
  };
  return {html, after};
};

const OPT = ['ক','খ','গ','ঘ','ঙ','চ'];
function resultHtml(r){
  return `<div class="card center"><div class="ring" style="--p:${r.percentage}"><span>${r.percentage}%</span></div><h2 style="margin:14px 0 4px">${esc(r.title)}</h2><p class="muted">${esc(r.subject||'')} · ${fmtDT(r.submittedAt)}</p><div class="grid g4" style="margin-top:18px"><div class="card" style="box-shadow:none"><b style="font-size:22px">${r.obtained}/${r.totalMarks}</b><div class="muted">প্রাপ্ত নম্বর</div></div><div class="card" style="box-shadow:none"><b style="font-size:22px;color:var(--ok)">${r.correct}</b><div class="muted">সঠিক</div></div><div class="card" style="box-shadow:none"><b style="font-size:22px;color:var(--err)">${r.incorrect}</b><div class="muted">ভুল</div></div><div class="card" style="box-shadow:none"><b style="font-size:22px;color:var(--muted)">${r.unanswered||0}</b><div class="muted">উত্তর দেননি</div></div></div><div class="row" style="justify-content:center;margin-top:18px"><button class="btn ghost" data-act="review" data-id="${esc(r.examId||r.id)}"><i class="fa-solid fa-list-check"></i> উত্তর পর্যালোচনা</button><a class="btn" href="#/exams">অন্য পরীক্ষা</a></div></div><div id="reviewBox"></div>`;
}
PAGES.exam = async ([id]) => {
  const exam = await get('exams/'+id);
  if(!exam || !exam.published) return {html:`<div class="container page">${emptyBox('fa-pen-to-square','পরীক্ষাটি পাওয়া যায়নি।','<p style="margin-top:14px"><a class="btn" href="#/exams">পরীক্ষা তালিকা</a></p>')}</div>`};
  exam.id = id; S.exam = exam;
  const done = await get(`examResults/${S.user.uid}/${id}`);
  if(done) return {html:`<div class="container page" style="max-width:820px">${resultHtml({...done,examId:id})}</div>`};
  const now = Date.now(); let block = '';
  if(exam.courseId && exam.courseId!=='all'){ const e = (await myEnrollments())[exam.courseId]; if(!e || e.status!=='approved') block = `এই পরীক্ষা দিতে কোর্সে এনরোল থাকতে হবে। <a href="#/course/${esc(exam.courseId)}" style="color:var(--green);font-weight:700">কোর্স দেখুন</a>`; }
  if(!block && exam.startAt>now) block = `পরীক্ষা শুরু হবে: <b>${fmtDT(exam.startAt)}</b>`;
  if(!block && exam.endAt && exam.endAt<now) block = 'পরীক্ষার সময় শেষ হয়ে গেছে।';
  const resume = (() => { try { const s = JSON.parse(localStorage.getItem(`aeb_exam_${S.user.uid}_${id}`)); return s && s.endAt > now; } catch(e){ return false; } })();
  const html = `<div class="container page" style="max-width:760px"><a href="#/exams" class="muted"><i class="fa-solid fa-arrow-left"></i> সব পরীক্ষা</a><div class="card" style="margin-top:12px"><span class="badge ${exam.type==='model'?'gold':''}">${exam.type==='model'?'মডেল টেস্ট':'পরীক্ষা'}</span><h2 style="margin:8px 0">${esc(exam.title)}</h2><div class="grid g3" style="margin:14px 0"><div class="card stat" style="box-shadow:none"><div class="ic"><i class="fa-solid fa-list-ol"></i></div><div><b>${exam.questionCount||0}</b><span class="muted">মোট প্রশ্ন</span></div></div><div class="card stat" style="box-shadow:none"><div class="ic"><i class="fa-solid fa-star"></i></div><div><b>${exam.totalMarks||0}</b><span class="muted">মোট নম্বর</span></div></div><div class="card stat" style="box-shadow:none"><div class="ic"><i class="fa-regular fa-clock"></i></div><div><b>${exam.duration}</b><span class="muted">মিনিট</span></div></div></div><h3 style="font-size:16px">নির্দেশনা</h3><ul style="margin:8px 0 16px 20px;color:var(--muted);font-size:14px"><li>প্রতিটি প্রশ্নের একটি মাত্র সঠিক উত্তর।</li><li>একবার পরীক্ষা জমা দিলে আর দেওয়া যাবে না।</li><li>সময় শেষ হলে উত্তরসমূহ স্বয়ংক্রিয়ভাবে জমা হবে।</li><li>পরীক্ষা চলাকালীন পেজ রিফ্রেশ করলেও সময় থামবে না।</li>${exam.instructions?`<li style="white-space:pre-line">${esc(exam.instructions)}</li>`:''}</ul>${block?`<div class="badge warn" style="padding:12px 16px;display:flex;justify-content:center">${block}</div>`:`<button class="btn green block" data-act="startExam"><i class="fa-solid fa-play"></i> ${resume?'চলমান পরীক্ষা চালিয়ে যান':'পরীক্ষা শুরু করুন'}</button>`}</div></div>`;
  return {html};
};

async function runExam(){
  const ex = S.exam; let qs;
  try { qs = toArr(await get('examQuestions/'+ex.id)).sort(byOrder); }
  catch(e){ toast('প্রশ্ন লোড করা যায়নি। '+dbErr(e),'error'); return; }
  if(!qs.length){ toast('এই পরীক্ষায় এখনো কোনো প্রশ্ন যুক্ত হয়নি।','error'); return; }
  const key = `aeb_exam_${S.user.uid}_${ex.id}`; let st = null;
  try { st = JSON.parse(localStorage.getItem(key)); } catch(e){}
  if(!st || !st.endAt || st.endAt < Date.now()) st = {endAt: Date.now()+ex.duration*60000, answers:{}};
  const R = S.run = {ex, qs, st, key, cur:0, busy:false};
  const save = () => { try { localStorage.setItem(key, JSON.stringify(R.st)); } catch(e){} };
  save();
  const tick = () => {
    const left = Math.max(0, R.st.endAt - Date.now()); const t = $('#timer'); if(!t) return;
    const m = Math.floor(left/60000), s = Math.floor(left%60000/1000);
    t.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; t.classList.toggle('low', left<300000);
    if(left<=0 && !R.busy){ toast('সময় শেষ! উত্তর জমা দেওয়া হচ্ছে…','info'); finishExam(); }
  };
  R.draw = () => {
    const q = R.qs[R.cur], a = R.st.answers, answered = Object.keys(a).length;
    app.innerHTML = `<div class="container page" style="max-width:900px"><div class="exam-bar"><div><b>${esc(ex.title)}</b><div class="muted" style="font-size:12px">${answered}/${qs.length} উত্তর দেওয়া হয়েছে</div></div><div class="timer" id="timer">--:--</div></div>
    <div class="card"><div class="row sp" style="margin-bottom:8px"><span class="badge">প্রশ্ন ${R.cur+1}/${qs.length}</span><span class="badge gold">${q.marks||1} নম্বর</span></div><h3 style="font-size:18px;margin-bottom:16px;white-space:pre-line;color:var(--text)">${esc(q.text)}</h3>${(q.options||[]).map((o,i)=>`<button class="opt ${a[q.id]===i?'sel':''}" data-act="pick" data-i="${i}"><span class="l">${OPT[i]||i+1}</span><span>${esc(o)}</span></button>`).join('')}<div class="row sp" style="margin-top:14px"><button class="btn ghost" data-act="qprev" ${R.cur===0?'disabled':''}><i class="fa-solid fa-arrow-left"></i> আগের</button>${a[q.id]!==undefined?'<button class="btn sm out" data-act="qclear">উত্তর মুছুন</button>':''}${R.cur<qs.length-1?'<button class="btn" data-act="qnext">পরের <i class="fa-solid fa-arrow-right"></i></button>':'<button class="btn green" data-act="submitExam"><i class="fa-solid fa-paper-plane"></i> জমা দিন</button>'}</div></div>
    <div class="card" style="margin-top:14px"><div class="row sp" style="margin-bottom:10px"><b>প্রশ্ন নেভিগেশন</b><button class="btn sm green" data-act="submitExam">পরীক্ষা জমা দিন</button></div><div class="qnav">${qs.map((x,i)=>`<button class="${i===R.cur?'cur':a[x.id]!==undefined?'ans':''}" data-act="qgo" data-i="${i}">${i+1}</button>`).join('')}</div></div></div>`;
    tick();
  };
  R.pick = i => { R.st.answers[R.qs[R.cur].id] = i; save(); R.draw(); };
  R.clear = () => { delete R.st.answers[R.qs[R.cur].id]; save(); R.draw(); };
  R.go = i => { R.cur = Math.max(0, Math.min(qs.length-1, i)); R.draw(); window.scrollTo(0,0); };
  S.cleanup = () => { clearInterval(R.timer); S.run = null; };
  R.timer = setInterval(tick, 1000); R.draw();
}
async function finishExam(force){
  const R = S.run; if(!R || R.busy) return;
  if(!force){
    const un = R.qs.length - Object.keys(R.st.answers).length;
    if(R.st.endAt - Date.now() > 0 && !await confirmBox(un?`আপনি ${un}টি প্রশ্নের উত্তর দেননি। তবুও জমা দেবেন?`:'পরীক্ষা জমা দিতে চান? জমা দেওয়ার পর আর পরিবর্তন করা যাবে না।','জমা দিন')) return;
  }
  R.busy = true; clearInterval(R.timer);
  app.innerHTML = `<div class="container page center"><div class="spin" style="margin:60px auto 16px"></div><p>ফলাফল প্রস্তুত করা হচ্ছে… অনুগ্রহ করে অপেক্ষা করুন।</p></div>`;
  try {
    const uid = S.user.uid, ex = R.ex;
    await db.ref(`examSubmissions/${uid}/${ex.id}`).set({answers:R.st.answers,submittedAt:TS,examId:ex.id});
    const res = await computeResult(ex, R.qs, R.st.answers);
    try { localStorage.removeItem(R.key); } catch(e){}
    S.run = null; S.cleanup = null;
    toast('পরীক্ষা সফলভাবে জমা হয়েছে','success');
    app.innerHTML = `<div class="container page" style="max-width:820px">${resultHtml({...res,examId:ex.id})}</div>`;
    pushNotification('activity','পরীক্ষা সম্পন্ন',`${S.profile.name} — ${ex.title}: ${res.obtained}/${res.totalMarks}`,'').catch(()=>{});
  } catch(e){
    R.busy = false;
    app.innerHTML = `<div class="container page">${emptyBox('fa-triangle-exclamation','জমা দেওয়া যায়নি: '+dbErr(e),'<p style="margin-top:14px"><button class="btn" data-act="retrySubmit">আবার চেষ্টা করুন</button></p>')}</div>`;
  }
}
async function computeResult(ex, qs, answers){
  const correctMap = await get('examAnswers/'+ex.id) || {};
  let obtained=0, total=0, correct=0, wrong=0, un=0;
  qs.forEach(q => { const m = Number(q.marks||1); total += m; const a = answers[q.id];
    if(a===undefined||a===null){ un++; return; }
    if(Number(a)===Number(correctMap[q.id])){ correct++; obtained += m; } else wrong++; });
  const res = {examId:ex.id,title:ex.title,subject:ex.subject||'',type:ex.type||'exam',totalMarks:total,obtained,correct,incorrect:wrong,unanswered:un,percentage:total?Math.round(obtained/total*100):0,submittedAt:TS};
  await db.ref(`examResults/${S.user.uid}/${ex.id}`).set(res);
  const saved = await get(`examResults/${S.user.uid}/${ex.id}`);
  return {...res, ...saved};
}
async function showReview(id){
  const box = $('#reviewBox'); if(!box) return; box.innerHTML = '<div class="card center" style="margin-top:14px"><div class="spin" style="margin:auto"></div></div>';
  try {
    const [qsO, ans, sub] = await Promise.all([get('examQuestions/'+id), get('examAnswers/'+id), get(`examSubmissions/${S.user.uid}/${id}`)]);
    const qs = toArr(qsO).sort(byOrder), mine = (sub&&sub.answers)||{};
    box.innerHTML = qs.map((q,n)=>`<div class="card" style="margin-top:14px"><div class="row sp"><span class="badge">প্রশ্ন ${n+1}</span><span class="badge ${mine[q.id]===undefined?'gray':Number(mine[q.id])===Number(ans&&ans[q.id])?'green':'red'}">${mine[q.id]===undefined?'উত্তর দেননি':Number(mine[q.id])===Number(ans&&ans[q.id])?'সঠিক':'ভুল'}</span></div><h3 style="font-size:16px;margin:8px 0;color:var(--text);white-space:pre-line">${esc(q.text)}</h3>${(q.options||[]).map((o,i)=>`<div class="opt ${i===Number(ans&&ans[q.id])?'right':(i===Number(mine[q.id])?'wrong':'')}"><span class="l">${OPT[i]||i+1}</span><span>${esc(o)}</span></div>`).join('')}</div>`).join('') || emptyBox('fa-circle-info','পর্যালোচনার তথ্য পাওয়া যায়নি।');
  } catch(e){ box.innerHTML = emptyBox('fa-triangle-exclamation', dbErr(e)); }
}

/* ----- Results ----- */
async function reconcileResults(){
  const uid = S.user.uid; const [subs, res] = await Promise.all([get('examSubmissions/'+uid), get('examResults/'+uid)]);
  const missing = Object.keys(subs||{}).filter(id=>!(res&&res[id])); if(!missing.length) return false;
  for(const id of missing){ try {
    const ex = await get('exams/'+id); if(!ex) continue; ex.id = id;
    const qs = toArr(await get('examQuestions/'+id)).sort(byOrder); await computeResult(ex, qs, subs[id].answers||{});
  } catch(e){ console.warn('reconcile', id, e); } }
  return true;
}
PAGES.results = async () => {
  await reconcileResults();
  const r = toArr(await get('examResults/'+S.user.uid)).sort((a,b)=>(a.submittedAt||0)-(b.submittedAt||0));
  const rev = [...r].reverse(); const avg = r.length ? Math.round(r.reduce((s,x)=>s+x.percentage,0)/r.length) : 0;
  const html = `<div class="container page"><div class="sec-h"><div><h2>ফলাফল ও পারফরম্যান্স</h2></div></div>${r.length?`<div class="grid g3" style="margin-bottom:18px"><div class="card stat"><div class="ic"><i class="fa-solid fa-pen-to-square"></i></div><div><b>${r.length}</b><span class="muted">মোট পরীক্ষা</span></div></div><div class="card stat"><div class="ic"><i class="fa-solid fa-chart-line"></i></div><div><b>${avg}%</b><span class="muted">গড় ফলাফল</span></div></div><div class="card stat"><div class="ic"><i class="fa-solid fa-trophy"></i></div><div><b>${Math.max(...r.map(x=>x.percentage))}%</b><span class="muted">সর্বোচ্চ</span></div></div></div>
  <div class="card" style="margin-bottom:18px"><h3 style="font-size:16px">পারফরম্যান্স হিস্ট্রি</h3><div class="hist">${r.slice(-12).map(x=>`<div style="height:${Math.max(x.percentage,4)}%" title="${esc(x.title)}"><span>${x.percentage}%</span></div>`).join('')}</div></div>
  <div class="grid g3">${rev.map(x=>`<div class="card"><div class="row sp"><span class="badge ${x.type==='model'?'gold':''}">${x.type==='model'?'মডেল টেস্ট':'পরীক্ষা'}</span><span class="badge ${x.percentage>=50?'green':'red'}">${x.percentage}%</span></div><h3 style="font-size:16px;margin:8px 0 2px">${esc(x.title)}</h3><p class="muted" style="font-size:13px">${esc(x.subject||'')} · ${fmtDate(x.submittedAt)}</p><div class="bar" style="margin:10px 0"><i style="width:${x.percentage}%"></i></div><div class="meta"><span>নম্বর: ${x.obtained}/${x.totalMarks}</span><span style="color:var(--ok)">সঠিক ${x.correct}</span><span style="color:var(--err)">ভুল ${x.incorrect}</span></div><a class="btn sm ghost" style="margin-top:10px" href="#/exam/${esc(x.id)}">বিস্তারিত ও পর্যালোচনা</a></div>`).join('')}</div>`:emptyBox('fa-square-poll-vertical','এখনো কোনো পরীক্ষা দেননি।','<p style="margin-top:14px"><a class="btn" href="#/exams">পরীক্ষা দিন</a></p>')}</div>`;
  return {html};
};

/* ---------- Actions & events ---------- */
const A = {
  openMenu: () => { $('#drawer').classList.add('open'); $('#scrim').classList.add('open'); },
  closeMenu: () => { $('#drawer').classList.remove('open'); $('#scrim').classList.remove('open'); },
  closeModal,
  logout: async () => { if(!await confirmBox('লগআউট করতে চান?','লগআউট')) return; A.closeMenu(); await auth.signOut(); toast('লগআউট সম্পন্ন','success'); },
  enroll: el => enroll(el.dataset.id),
  startExam: () => runExam(),
  pick: el => S.run && S.run.pick(+el.dataset.i),
  qclear: () => S.run && S.run.clear(),
  qnext: () => S.run && S.run.go(S.run.cur+1),
  qprev: () => S.run && S.run.go(S.run.cur-1),
  qgo: el => S.run && S.run.go(+el.dataset.i),
  submitExam: () => finishExam(false),
  retrySubmit: () => finishExam(true),
  review: el => showReview(el.dataset.id),
  googleLogin: async el => {
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({prompt:'select_account'});
    btnLoading(el,true);
    try { await auth.signInWithPopup(p); toast('Google দিয়ে লগইন সফল হয়েছে','success'); }
    catch(e){
      if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(e.code)){ try { await auth.signInWithRedirect(p); return; } catch(e2){ e = e2; } }
      if(!['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(e.code)) toast(authErr(e),'error');
      btnLoading(el,false);
    }
  },
  forgot: async () => {
    const em = ($('form[data-form=login] [name=email]')?.value||'').trim();
    if(!isEmail(em)){ toast('প্রথমে উপরের ঘরে আপনার ইমেইল লিখুন।','error'); return; }
    try { await auth.sendPasswordResetEmail(em); toast('পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে।','success'); } catch(e){ toast(authErr(e),'error'); }
  }
};
let FORMS_READY;
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if(!el) return; const fn = A[el.dataset.act]; if(fn){ const h = el.tagName==='A' ? (el.getAttribute('href')||'') : ''; if(!h.startsWith('#/')) e.preventDefault(); fn(el,e); } });
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if(!f) return; e.preventDefault(); const fn = FORMS[f.dataset.form]; if(fn) fn(f); });

/* ---------- Auth state ---------- */
function showPhoneGate(){
  S.lockModal = true;
  openModal(`<h3>মোবাইল নম্বর দিন</h3><p class="muted" style="margin-bottom:14px">চালিয়ে যেতে আপনার মোবাইল নম্বর দেওয়া আবশ্যক।</p><form data-form="phone" novalidate>${fld('মোবাইল নম্বর','phone','tel','01XXXXXXXXX','autocomplete="tel"')}<button class="btn green block" type="submit">সংরক্ষণ করে চালিয়ে যান</button></form><p class="center" style="margin-top:12px"><a href="javascript:void(0)" data-act="gateLogout" class="muted">লগআউট</a></p>`);
}
FORMS.phone = async f => {
  const phone = String(new FormData(f).get('phone')||'').trim().replace(/[\s-]/g,''); clearErr(f);
  if(!isPhone(phone)){ setErr(f,'phone','সঠিক বাংলাদেশি মোবাইল নম্বর দিন'); return; }
  const btn = $('button[type=submit]',f); btnLoading(btn,true);
  try { await db.ref('users/'+S.user.uid+'/phone').set(phone); S.profile.phone = phone; S.lockModal = false; closeModal(); toast('নম্বর সংরক্ষিত হয়েছে','success'); router(); }
  catch(e){ toast(dbErr(e),'error'); }
  finally { btnLoading(btn,false); }
};
A.gateLogout = async () => { S.lockModal = false; closeModal(); await auth.signOut(); };
async function afterAuth(user){
  S.user = user;
  if(!user){ S.profile = null; S.cache = {}; renderChrome(); return; }
  let p = await get('users/'+user.uid);
  if(!p){ await createProfile(user, {name:user.displayName||'', phone:''}); p = await get('users/'+user.uid); }
  if(p && p.status === 'blocked'){ await auth.signOut(); toast('আপনার অ্যাকাউন্টটি সীমিত করা হয়েছে। অনুগ্রহ করে যোগাযোগ করুন।','error'); return; }
  S.profile = p || {name:user.displayName||'শিক্ষার্থী', status:'active'};
  renderChrome();
  if(!S.profile.phone) showPhoneGate();
  if(S.redirect){ const r = S.redirect; S.redirect = null; if(location.hash!==r){ goReplace(r); return; } }
  if(['login','register',''].includes(parseHash().name) || !location.hash){ if(parseHash().name!=='home') goReplace('#/dashboard'); }
  router();
}

async function boot(){
  if(!CONFIGURED){
    $('#boot').remove();
    $('#app').innerHTML = `<div class="container"><div class="cfgwarn"><h2><i class="fa-solid fa-triangle-exclamation" style="color:var(--warn)"></i> Firebase কনফিগারেশন প্রয়োজন</h2><p style="margin-top:8px">ফাইলের <code>FIREBASE_CONFIG</code> অংশে আপনার Firebase প্রজেক্টের তথ্য বসান। বিস্তারিত সেটআপ গাইড দেখুন।</p></div></div>`; renderChrome(); return;
  }
  await loadSite(); renderChrome();
  auth.getRedirectResult().catch(e => { if(e && e.code) toast(authErr(e),'error'); });
  let first = true;
  auth.onAuthStateChanged(async user => {
    if(S.registering) return;
    try { await afterAuth(user); if(!user) router(); }
    catch(e){ console.error(e); toast(dbErr(e),'error'); if(!user) router(); }
    if(first){ first = false; const b = $('#boot'); b.style.opacity = 0; setTimeout(()=>b.remove(), 350); }
  });
}
boot();
