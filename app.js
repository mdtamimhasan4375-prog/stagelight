'use strict';
/* StageLight Theatre — Bailey Road, Dhaka. All accounts, bookings, reviews and
   memberships live only in this browser (localStorage). Passwords are stored
   as a salted hash, never in plain text, and are never sent anywhere. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('sl_'+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem('sl_'+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bdt=n=>'৳'+Number(Math.round(n)).toLocaleString('en-IN');
const uid=p=>p+'-'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,6).toUpperCase();
function toast(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}
 t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3600)}
function hashStr(str,seed){let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;
 for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
 h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return (h2>>>0).toString(16).padStart(8,'0')+(h1>>>0).toString(16).padStart(8,'0')}
function passHash(pw,salt){let h=pw;for(let i=0;i<4000;i++)h=hashStr(salt+':'+h+':'+i,i);return h}
const seedNum=s=>parseInt(hashStr(s,7).slice(0,8),16);
const img=f=>'images/'+f;
const fmtDate=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const stars=r=>{const f=Math.round(r);return '★'.repeat(f)+'☆'.repeat(5-f)};

/* ---------- accounts ---------- */
const users=()=>store.get('users',[]);
const session=()=>store.get('session',null);
const me=()=>{const s=session();return s?users().find(u=>u.email===s)||null:null};
function saveUser(u){const all=users();const i=all.findIndex(x=>x.email===u.email);
 if(i>=0)all[i]=u;else all.push(u);store.set('users',all)}
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const validPhone=p=>/^(\+?880)?01[3-9]\d{8}$/.test(String(p).replace(/[\s-]/g,''));

/* ---------- venue & seating ---------- */
const HALLS={
 'Grand Hall':{cap:276,stalls:10,balcony:6,box:10,desc:'Our 276-seat proscenium house with gilded boxes, a full fly tower and the famous burgundy house curtain woven in Narayanganj.'},
 'Studio Theatre':{cap:156,stalls:6,balcony:3,box:6,desc:'An intimate 156-seat black-box studio for new writing, one-person shows and late-night work, seats wrapping three sides of the stage.'},
 'Rooftop Stage':{cap:192,stalls:7,balcony:4,box:8,desc:'Open-air performances under the Dhaka sky on our Bailey Road rooftop, with raked seating, festoon lights and the city as backdrop.'}};
const SECTIONS=[{id:'stalls',name:'Stalls',factor:1},{id:'balcony',name:'Balcony',factor:.7},{id:'box',name:'Boxes',factor:1.6}];
function seatPrice(show,secId){const f=SECTIONS.find(s=>s.id===secId).factor;
 return Math.max(200,Math.round(show.base*f/50)*50)}
function seatPlan(show){const h=HALLS[show.venue],plan=[];
 const mk=(sec,rows,per,prefix)=>{for(let r=0;r<rows;r++){const row=String.fromCharCode(65+r);
  for(let n=1;n<=per;n++)plan.push({id:prefix+row+n,sec,row,n,label:row+n})}};
 mk('stalls',h.stalls,16,'S');mk('balcony',h.balcony,16,'B');
 for(let n=1;n<=h.box;n++)plan.push({id:'XL'+n,sec:'box',row:'L',n,label:'Box L'+n});
 for(let n=1;n<=h.box;n++)plan.push({id:'XR'+n,sec:'box',row:'R',n,label:'Box R'+n});
 return plan}
function bookedSeatIds(showId,date,time){const ids=new Set();
 store.get('bookings',[]).filter(b=>b.showId===showId&&b.date===date&&b.time===time&&b.status!=='cancelled')
  .forEach(b=>b.seats.forEach(s=>ids.add(s.id)));return ids}
function isSold(show,perf,seat,booked){if(booked.has(seat.id))return true;
 return seedNum(show.id+perf.date+perf.time+seat.id)%100<perf.sold}
function seatsLeft(show,perf){const booked=bookedSeatIds(show.id,perf.date,perf.time);
 return seatPlan(show).filter(s=>!isSold(show,perf,s,booked)).length}

/* ---------- productions ---------- */
const P=(date,time,sold)=>({date,time,sold});
const SHOWS=[
{id:'last-rickshaw',title:'The Last Rickshaw of Bailey Road',genre:'Drama',venue:'Grand Hall',base:800,img:'actors-acting.jpg',tag:'Now showing',writer:'Farhana Kabir',director:'Rezaul Karim Shanto',runtime:'2 hrs 10 mins',interval:'One interval',age:'12+',lang:'Bengali with English surtitles',rating:4.8,rcount:412,
 syn:'On the last evening before Bailey Road is closed to rickshaws forever, puller Jalal Mia takes one final passenger — the schoolteacher who taught him to read forty years ago. Farhana Kabir\u2019s tender two-hander became the talk of last season and returns by overwhelming demand, with its celebrated rain-soaked final scene staged under a real monsoon of light.',
 cast:[['Nasrin Sultana','Rokeya Begum'],['Arif Chowdhury','Jalal Mia'],['Priya Das','Young Rokeya'],['Kamrul Hasan','The Traffic Sergeant']],
 perfs:[P('2027-01-09','7:00 PM',78),P('2027-01-10','3:30 PM',64),P('2027-01-15','7:00 PM',85),P('2027-01-16','7:00 PM',91),P('2027-01-22','7:00 PM',72),P('2027-01-23','3:30 PM',58)]},
{id:'gilded-hour',title:'The Gilded Hour',genre:'Musical',venue:'Grand Hall',base:1500,img:'audience-lively.jpg',tag:'Now showing',writer:'Music by Imran Feroz · Book by Sharmin Akter',director:'Debjani Roy',runtime:'2 hrs 35 mins',interval:'One interval',age:'8+',lang:'Bengali & English',rating:4.9,rcount:689,
 syn:'Dhaka, 1962. A young radio singer, a borrowed harmonium and one golden hour of airtime that could change everything. With a 14-piece live orchestra, 22 original songs and a finale that brings the whole house to its feet, The Gilded Hour is the musical event of the season.',
 cast:[['Mousumi Rahman','Anwara'],['Tanvir Hossain','Salim'],['Farida Yasmin','Begum Sahiba'],['Rashed Khan','The Station Master']],
 perfs:[P('2027-01-08','7:30 PM',88),P('2027-01-09','3:30 PM',70),P('2027-01-14','7:30 PM',82),P('2027-01-21','7:30 PM',90),P('2027-01-28','7:30 PM',76),P('2027-02-04','7:30 PM',66)]},
{id:'raag-and-river',title:'Raag & River',genre:'Dance',venue:'Grand Hall',base:1000,img:'group-dancing.jpg',tag:'Now showing',writer:'Choreography by Ananya Bhattacharjee',director:'Ananya Bhattacharjee',runtime:'1 hr 40 mins',interval:'No interval',age:'All ages',lang:'Dance, live music',rating:4.7,rcount:298,
 syn:'Sixteen dancers, five rivers, one unbroken current of movement. Raag & River weaves Kathak footwork with the rowing songs of the Padma and the harvest dances of the haor, performed to live tabla, sarod and voice.',
 cast:[['Ananya Bhattacharjee','Principal Dancer'],['Sourav Mondal','Principal Dancer'],['StageLight Dance Ensemble','Company of 16']],
 perfs:[P('2027-01-11','7:00 PM',62),P('2027-01-18','7:00 PM',71),P('2027-01-25','7:00 PM',68),P('2027-02-01','7:00 PM',55)]},
{id:'monsoon-letters',title:'Monsoon Letters',genre:'Drama',venue:'Studio Theatre',base:600,img:'people-curtain.jpg',tag:'Now showing',writer:'Hasan Mahmudul',director:'Laila Ferdous',runtime:'1 hr 55 mins',interval:'No interval',age:'14+',lang:'Bengali',rating:4.6,rcount:187,
 syn:'Two estranged sisters. One tin trunk of unsent letters. As the first monsoon rain hammers the roof of their old Wari house, forty years of silence finally finds its words. An intimate studio production performed within arm\u2019s reach of the front row.',
 cast:[['Shirin Akhtar','Boro Apa'],['Nusrat Jahan','Chhoto'],['Biplab Saha','The Postman']],
 perfs:[P('2027-01-12','7:00 PM',74),P('2027-01-13','7:00 PM',69),P('2027-01-19','7:00 PM',81),P('2027-01-26','7:00 PM',63)]},
{id:'midnight-dhanmondi',title:'Midnight in Dhanmondi',genre:'Comedy',venue:'Rooftop Stage',base:700,img:'stage-colour-beams.jpg',tag:'Now showing',writer:'Rifatul Islam',director:'Rifatul Islam',runtime:'2 hrs',interval:'One interval',age:'12+',lang:'Bengali & English',rating:4.5,rcount:356,
 syn:'A wedding hall double-booked, a generator that only works when nobody looks at it, and two families determined to out-celebrate each other. Dhaka\u2019s favourite rooftop comedy returns with a brand-new second act and the city lights as its set.',
 cast:[['Shakil Ahmed','Haji Sahib'],['Rumana Chowdhury','Mrs. Rahman'],['Fahim Rahman','The Electrician'],['Tania Sultana','The Bride']],
 perfs:[P('2027-01-10','7:30 PM',66),P('2027-01-17','7:30 PM',73),P('2027-01-24','7:30 PM',79),P('2027-01-31','7:30 PM',60)]},
{id:'clockmakers-daughter',title:'The Clockmaker\u2019s Daughter',genre:'Family',venue:'Studio Theatre',base:500,img:'children-stage.jpg',tag:'Now showing',writer:'Adapted by Mita Chowdhury',director:'Mita Chowdhury',runtime:'1 hr 15 mins',interval:'No interval',age:'5+',lang:'Bengali',rating:4.8,rcount:264,
 syn:'Every clock in Old Dhaka has stopped at midnight — except one. Young Mira must wind the great tower clock before the city forgets how to wake up. Puppetry, shadow play and a ticking orchestra of spoons and teacups make this the family show of the season.',
 cast:[['Ayesha Siddiqua','Mira'],['Harun-or-Rashid','Grandfather'],['StageLight Youth Company','The Clockwork Chorus']],
 perfs:[P('2027-01-10','11:00 AM',71),P('2027-01-17','11:00 AM',77),P('2027-01-24','11:00 AM',84),P('2027-01-31','11:00 AM',69)]},
{id:'night-train',title:'The Night Train to Sylhet',genre:'Thriller',venue:'Grand Hall',base:900,img:'stage-smoke.jpg',tag:'Opening this season',writer:'Omar Faruk',director:'Selim Reza',runtime:'2 hrs 20 mins',interval:'One interval',age:'14+',lang:'Bengali with English surtitles',rating:4.7,rcount:143,
 syn:'Seven passengers board the 11:45 to Sylhet. By Kamalapur, one of them is missing — and the conductor swears the train never stopped. A locked-carriage thriller staged inside a full-size moving carriage set, with a final twist audiences are sworn to secrecy about.',
 cast:[['Mahfuzur Rahman','The Conductor'],['Ishrat Jahan','Dr. Sen'],['Zahid Hasan','The Inspector'],['Kazi Maruf','The Poet']],
 perfs:[P('2027-02-06','7:00 PM',52),P('2027-02-07','7:00 PM',48),P('2027-02-13','7:00 PM',57),P('2027-02-20','7:00 PM',44),P('2027-02-27','7:00 PM',39)]},
{id:'swan-of-the-haor',title:'Swan of the Haor',genre:'Dance',venue:'Grand Hall',base:1200,img:'dancer-silhouette.jpg',tag:'Opening this season',writer:'Choreography by Priyanka Das',director:'Priyanka Das',runtime:'1 hr 50 mins',interval:'One interval',age:'All ages',lang:'Ballet, recorded score',rating:4.9,rcount:98,
 syn:'A new full-length ballet inspired by the migratory swans of Tanguar Haor, danced by our resident company with guest principal Priyanka Das. Mist, moonlight and twenty-four dancers in white — book early, the opening weekend is nearly full.',
 cast:[['Priyanka Das','The Swan'],['Arko Banerjee','The Fisherman'],['StageLight Ballet','Corps de Ballet']],
 perfs:[P('2027-02-12','7:00 PM',83),P('2027-02-13','3:30 PM',76),P('2027-02-19','7:00 PM',71),P('2027-02-26','7:00 PM',64)]},
{id:'paper-boats',title:'Paper Boats',genre:'Drama',venue:'Studio Theatre',base:650,img:'stage-chairs-blue.jpg',tag:'Opening this season',writer:'Nabila Rahman',director:'Arman Hossain',runtime:'1 hr 35 mins',interval:'No interval',age:'12+',lang:'Bengali',rating:4.6,rcount:76,
 syn:'Three childhood friends meet on the Buriganga bank where they once raced paper boats, each carrying a secret the river already knows. The winner of our 2026 New Writing Prize, directed with a single row of chairs and a rising tide of light.',
 cast:[['Sabbir Ahmed','Rana'],['Mehnaz Tabassum','Shimu'],['Dipu Barua','Kiron']],
 perfs:[P('2027-02-09','7:00 PM',41),P('2027-02-16','7:00 PM',37),P('2027-02-23','7:00 PM',45),P('2027-03-02','7:00 PM',33)]},
{id:'tea-stall-tales',title:'Tea Stall Tales',genre:'Comedy',venue:'Rooftop Stage',base:550,img:'mic-balconies.jpg',tag:'Later this season',writer:'The StageLight Ensemble',director:'Khaled Mahmud',runtime:'1 hr 45 mins',interval:'No interval',age:'10+',lang:'Bengali',rating:4.4,rcount:121,
 syn:'Everything in Dhaka is decided at a tea stall — elections, weddings, cricket selections. Five actors, forty characters and one very patient tea-maker in our beloved sketch comedy, refreshed with new scenes for 2027.',
 cast:[['Khaled Mahmud','Mama'],['Sadia Afrin','Various'],['Roni Das','Various'],['Imtiaz Hossain','Various']],
 perfs:[P('2027-03-05','7:30 PM',38),P('2027-03-12','7:30 PM',34),P('2027-03-19','7:30 PM',42),P('2027-03-26','7:30 PM',29)]},
{id:'the-soloist',title:'The Soloist: An Evening of Song',genre:'Musical',venue:'Grand Hall',base:1100,img:'orchestra.jpg',tag:'Later this season',writer:'Musical direction by Partha Barua',director:'Debjani Roy',runtime:'2 hrs',interval:'One interval',age:'All ages',lang:'Bengali & English',rating:4.8,rcount:87,
 syn:'One voice, one orchestra, thirty years of songs. In a single evening our leading lady revisits the great numbers from StageLight musicals past and present, from The Gilded Hour to songs never before heard outside the rehearsal room.',
 cast:[['Mousumi Rahman','The Soloist'],['StageLight Orchestra','18 musicians']],
 perfs:[P('2027-03-06','7:00 PM',47),P('2027-03-13','7:00 PM',43),P('2027-03-20','7:00 PM',51)]},
{id:'curtain-call',title:'Curtain Call Confessions',genre:'Drama',venue:'Studio Theatre',base:750,img:'solo-spotlight.jpg',tag:'Later this season',writer:'Written & performed by Nasrin Sultana',director:'Laila Ferdous',runtime:'1 hr 20 mins',interval:'No interval',age:'14+',lang:'Bengali & English',rating:4.9,rcount:64,
 syn:'After 300 performances and one unforgettable forgotten line, a veteran actress steps into a single spotlight to tell the truth about a life in the theatre — the triumphs, the disasters and the night the house curtain refused to open.',
 cast:[['Nasrin Sultana','Herself']],
 perfs:[P('2027-03-08','7:00 PM',56),P('2027-03-15','7:00 PM',49),P('2027-03-22','7:00 PM',44),P('2027-03-29','7:00 PM',38)]}
];
const showById=id=>SHOWS.find(s=>s.id===id);
const SEED_REVIEWS=[
['last-rickshaw','Sharmin Akter',5,'I cried at a rickshaw bell. The rain scene alone is worth the ticket — the whole hall was silent, then on its feet.'],
['last-rickshaw','Tanvirul Islam',5,'Nasrin Sultana and Arif Chowdhury are extraordinary together. Best Bengali play I have seen in Dhaka in years.'],
['gilded-hour','Farhana Rahman',5,'The finale had strangers holding hands. Book the balcony for the full orchestra sound.'],
['gilded-hour','Rashedul Karim',4,'Glorious songs, gorgeous costumes. Slightly long first act, but the second half flies.'],
['raag-and-river','Anika Chowdhury',5,'Kathak footwork like rainfall. My mother, a dancer herself, was speechless.'],
['monsoon-letters','Rezwan Ahmed',5,'So intimate you can hear the letters being unfolded. Devastating and beautiful.'],
['midnight-dhanmondi','Sakib Hasan',4,'Laughed until my cheeks hurt. Rooftop at night with Dhaka glittering behind the stage — magic.'],
['clockmakers-daughter','Nusrat Ferdous',5,'My six-year-old has talked about Mira for a week. The spoon orchestra is genius.'],
['night-train','Arifur Rahman',5,'I will not spoil the twist. I will say the carriage set deserves its own round of applause.'],
['swan-of-the-haor','Priya Sarker',5,'Twenty-four swans in the mist. I forgot to breathe during the second act.'],
['paper-boats','Mahmudul Hasan',4,'Quiet, honest, beautifully lit. The last five minutes landed like a wave.'],
['tea-stall-tales','Imran Hossain',4,'The cricket selection scene is painfully accurate. Mama deserves a national award.'],
['the-soloist','Shirin Rahman',5,'One voice filling the Grand Hall without a microphone for the encore. Unforgettable.'],
['curtain-call','Kazi Nazrul Islam',5,'Funny, raw and generous. Every theatre lover in Dhaka should see this.']];
const allReviews=id=>SEED_REVIEWS.filter(r=>r[0]===id).map(r=>({name:r[1],stars:r[2],text:r[3],seed:true}))
 .concat(store.get('reviews',[]).filter(r=>r.showId===id));
const savedIds=()=>store.get('saved_'+(session()||'guest'),[]);
function toggleSave(id){const k='saved_'+(session()||'guest');let a=store.get(k,[]);
 const on=a.includes(id);a=on?a.filter(x=>x!==id):a.concat(id);store.set(k,a);
 toast(on?'Removed from your saved shows':'Saved — find it in My StageLight');return !on}

/* ---------- chrome ---------- */
const NAV=[['index.html','Home'],['shows.html','What\u2019s On'],['membership.html','Membership'],
 ['about.html','About'],['faq.html','FAQ'],['contact.html','Contact']];
function header(page){const u=me();const theme=store.get('theme','dark');
 document.documentElement.dataset.theme=theme==='light'?'light':'dark';
 return `<div class="topbar"><div class="wrap"><span>27 Bailey Road, Dhaka 1000 · Box office 10 AM–8 PM daily</span>
 <span><a href="tel:+880241057788" style="color:#e8d5ae">+880 2-4105-7788</a> · <a href="mailto:boxoffice@stagelighttheatre.com.bd" style="color:#e8d5ae">boxoffice@stagelighttheatre.com.bd</a></span></div></div>
 <header class="site"><div class="nav">
 <a class="brand" href="index.html"><span class="mark">S</span><span><b>StageLight</b><span>Theatre · Dhaka</span></span></a>
 <nav class="links">${NAV.map(n=>`<a href="${n[0]}" class="${page===n[0]?'on':''}">${n[1]}</a>`).join('')}
 ${u?`<a href="dashboard.html" class="${page==='dashboard.html'?'on':''}">My StageLight</a>`:`<a href="login.html" class="${page==='login.html'?'on':''}">Sign In</a>`}
 </nav>
 <button class="iconbtn" id="themeBtn" title="Switch between evening and matinee theme">${theme==='light'?'☾ Evening':'☀ Matinee'}</button>
 ${u?`<button class="iconbtn" id="logoutBtn">Sign out (${esc(u.name.split(' ')[0])})</button>`:`<a class="btn small" href="signup.html">Join free</a>`}
 </div><div class="marquee"></div></header>`}
function footer(){return `<footer class="site"><div class="marquee"></div><div class="cols">
 <div><h4>StageLight Theatre</h4><p>27 Bailey Road, Dhaka 1000<br>Grand Hall · Studio Theatre · Rooftop Stage<br>Staging original theatre since 1998.</p>
 <p><a href="tel:+880241057788">+880 2-4105-7788</a><a href="mailto:boxoffice@stagelighttheatre.com.bd">boxoffice@stagelighttheatre.com.bd</a></p></div>
 <div><h4>Visit</h4><a href="shows.html">What\u2019s on</a><a href="membership.html">Membership</a><a href="about.html">About &amp; our halls</a><a href="faq.html">Frequently asked questions</a><a href="contact.html">Contact &amp; directions</a></div>
 <div><h4>Your account</h4><a href="login.html">Sign in</a><a href="signup.html">Create account</a><a href="dashboard.html">My tickets &amp; saved shows</a><a href="forgot.html">Reset password</a></div>
 <div><h4>Box office</h4><p>Open daily 10:00 AM – 8:00 PM<br>Performance days until curtain-up.<br>Group bookings (10+):<br><a href="mailto:groups@stagelighttheatre.com.bd">groups@stagelighttheatre.com.bd</a></p></div>
 </div><div class="copy">© 2027 StageLight Theatre Trust, Dhaka. All productions, artists and prices shown are this season\u2019s programme.</div></footer>`}
function bindChrome(){$('#themeBtn').onclick=()=>{const t=store.get('theme','dark')==='light'?'dark':'light';
  store.set('theme',t);location.reload()};
 const lo=$('#logoutBtn');if(lo)lo.onclick=()=>{store.set('session',null);toast('Signed out. See you at the theatre.');setTimeout(()=>location.href='index.html',600)}}
function render(page,html){$('#app').innerHTML=header(page)+html+footer();bindChrome();window.scrollTo(0,0)}
const qs=k=>new URLSearchParams(location.search).get(k);

function posterCard(s){const saved=savedIds().includes(s.id);
 const next=s.perfs[0];
 return `<article class="poster"><div class="ph"><a href="show.html?id=${s.id}"><img src="${img(s.img)}" alt="${esc(s.title)} at StageLight Theatre"></a>
 <span class="tag">${s.tag}</span></div><div class="bd">
 <span class="eyebrow">${s.genre} · ${s.venue}</span>
 <h3><a href="show.html?id=${s.id}">${esc(s.title)}</a></h3>
 <div class="meta"><span class="stars">${stars(s.rating)}</span> ${s.rating} (${s.rcount} reviews)</div>
 <div class="meta">Next performance: ${fmtDate(next.date)} · ${next.time}<br>${s.runtime} · Ages ${s.age}</div>
 <div class="foot"><span class="price">from ${bdt(seatPrice(s,'balcony'))}</span>
 <span><button class="savebtn ${saved?'on':''}" data-save="${s.id}">${saved?'♥ Saved':'♡ Save'}</button>
 <a class="btn small" href="show.html?id=${s.id}">Book</a></span></div></div></article>`}
function bindSaves(root=document){$$('[data-save]',root).forEach(b=>b.onclick=e=>{e.preventDefault();
 const on=toggleSave(b.dataset.save);b.classList.toggle('on',on);b.textContent=on?'♥ Saved':'♡ Save'})}
function newsletterBlock(){return `<section class="tight"><div class="wrap"><div class="card" style="display:flex;gap:26px;flex-wrap:wrap;align-items:center">
 <div style="flex:1;min-width:260px"><span class="eyebrow">The Prompt Book</span>
 <h2 style="margin-bottom:6px">First to know, first to book</h2>
 <p class="mut" style="margin:0">Our monthly letter: new productions, member pre-sales, ৳300 rush tickets and backstage stories. One email a month, never more.</p></div>
 <form id="nlForm" style="flex:1;min-width:260px"><div style="display:flex;gap:10px;flex-wrap:wrap">
 <input type="email" id="nlEmail" aria-label="Email address" style="flex:1;min-width:200px">
 <button class="btn" type="submit">Subscribe</button></div><div class="err" id="nlErr"></div></form></div></div></section>`}
function bindNewsletter(){const f=$('#nlForm');if(!f)return;f.onsubmit=e=>{e.preventDefault();
 const em=$('#nlEmail').value.trim();
 if(!validEmail(em)){$('#nlErr').textContent='Please enter a valid email address.';return}
 const list=store.get('newsletter',[]);if(!list.includes(em))list.push(em);store.set('newsletter',list);
 $('#nlErr').textContent='';f.reset();toast('Welcome to The Prompt Book — your first letter arrives with the new season.')}}

/* ---------- home ---------- */
function pageHome(){const now=SHOWS.filter(s=>s.tag==='Now showing');
 const later=SHOWS.filter(s=>s.tag!=='Now showing');
 render('index.html',`
 <div class="hero"><img class="bg" src="${img('hero-curtain.jpg')}" alt="The burgundy house curtain of the StageLight Grand Hall under a spotlight">
 <div class="shade"></div><div class="wrap">
 <span class="eyebrow">Bailey Road · Dhaka · Since 1998</span>
 <h1>The curtain rises<br>on Bailey Road.</h1>
 <p class="lead">Twelve original productions this season across three stages — searing Bengali drama, a full-orchestra musical, ballet under the mist and comedy on the rooftop. Choose your exact seats and be home by the last rickshaw.</p>
 <p style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="shows.html">Browse what\u2019s on</a>
 <a class="btn ghost" href="membership.html">Become a member</a></p>
 <div class="stats"><div><b>3</b><span>Stages</span></div><div><b>12</b><span>Productions</span></div>
 <div><b>624</b><span>Seats nightly</span></div><div><b>29 yrs</b><span>On Bailey Road</span></div></div>
 </div></div>
 <section><div class="wrap"><span class="eyebrow">Now showing</span><h2>On our stages this week</h2>
 <div class="grid">${now.map(posterCard).join('')}</div></div></section>
 <section style="background:var(--bg2)"><div class="wrap"><div class="split">
 <div><span class="eyebrow">Membership</span><h2>Members book first — and pay less</h2>
 <p class="mut">Priority booking a week before the public, up to 25% off every ticket, free exchanges and invitations to rehearsals and first nights. Membership starts at ৳2,500 a year and most members save that back by their fourth visit.</p>
 <p><a class="btn" href="membership.html">See membership tiers</a></p></div>
 <img src="${img('hall-boxes.jpg')}" alt="Gilded boxes in the StageLight Grand Hall" style="border-radius:14px;border:1px solid var(--line)">
 </div></div></section>
 <section><div class="wrap"><span class="eyebrow">Opening &amp; later this season</span><h2>Plan your season</h2>
 <div class="grid">${later.map(posterCard).join('')}</div></div></section>
 <section style="background:var(--bg2)"><div class="wrap"><span class="eyebrow">From the audience</span><h2>What Dhaka is saying</h2>
 <div class="grid3">${SEED_REVIEWS.slice(0,6).map(r=>{const s=showById(r[0]);
  return `<div class="review"><span class="stars">${stars(r[2])}</span>
  <p>“${esc(r[3])}”</p><p class="mut small">— ${esc(r[1])} on <a href="show.html?id=${s.id}">${esc(s.title)}</a></p></div>`}).join('')}
 </div></div></section>
 <section><div class="wrap"><span class="eyebrow">Inside StageLight</span><h2>Three stages, one roof</h2>
 <div class="gallery">
 ${[['hall-wide.jpg','The Grand Hall before doors'],['hall-gold.jpg','Gilded balconies, Grand Hall'],
  ['hall-modern.jpg','Raked seating, Rooftop Stage'],['stage-empty-curtain.jpg','Curtain up in five minutes'],
  ['dancer-spotlight.jpg','Raag &amp; River in rehearsal'],['instruments-stage.jpg','Orchestra set for The Soloist'],
  ['stage-set-design.jpg','A painted backdrop rises'],['performer-silhouette.jpg','Half-hour call'],
  ['stage-red-curtain-seats.jpg','First rows, first night'],['hall-red-seats.jpg','Balcony reds'],
  ['stage-beams.jpg','Lighting focus, Tuesday'],['curtain-beam.jpg','One light, one story']]
  .map(g=>`<figure><img src="${img(g[0])}" alt="${g[1]}"><figcaption>${g[1]}</figcaption></figure>`).join('')}
 </div></div></section>
 ${newsletterBlock()}`);
 bindSaves();bindNewsletter()}

/* ---------- shows listing ---------- */
function pageShows(){const genres=['All genres',...new Set(SHOWS.map(s=>s.genre))];
 const venues=['All halls',...Object.keys(HALLS)];
 render('shows.html',`<section class="tight"><div class="wrap">
 <span class="eyebrow">January – March 2027</span><h1>What\u2019s on</h1>
 <p class="mut" style="max-width:680px">Every production this season, across the Grand Hall, Studio Theatre and Rooftop Stage. Search by title, writer or director, or filter by genre, hall and month.</p>
 <div class="toolbar">
  <div class="field" style="flex:2"><label for="q">Search</label><input id="q" type="search"></div>
  <div class="field"><label for="fGenre">Genre</label><select id="fGenre">${genres.map(g=>`<option>${g}</option>`).join('')}</select></div>
  <div class="field"><label for="fVenue">Hall</label><select id="fVenue">${venues.map(v=>`<option>${v}</option>`).join('')}</select></div>
  <div class="field"><label for="fMonth">Month</label><select id="fMonth"><option value="">All months</option>
   <option value="2027-01">January 2027</option><option value="2027-02">February 2027</option><option value="2027-03">March 2027</option></select></div>
  <div class="field"><label for="fSort">Sort by</label><select id="fSort">
   <option value="date">Next performance</option><option value="rating">Highest rated</option>
   <option value="priceAsc">Price: low to high</option><option value="priceDesc">Price: high to low</option>
   <option value="title">Title A–Z</option></select></div>
  <div class="field" style="flex:0"><label>View</label><button class="iconbtn" id="viewBtn">☰ List</button></div>
 </div>
 <p class="mut" id="countLine"></p><div class="grid" id="results"></div>
 </div></section>${newsletterBlock()}`);
 let listView=false;
 const draw=()=>{const q=$('#q').value.trim().toLowerCase(),g=$('#fGenre').value,v=$('#fVenue').value,
  m=$('#fMonth').value,sort=$('#fSort').value;
  let out=SHOWS.filter(s=>(!q||(s.title+' '+s.writer+' '+s.director+' '+s.genre).toLowerCase().includes(q))
   &&(g==='All genres'||s.genre===g)&&(v==='All halls'||s.venue===v)
   &&(!m||s.perfs.some(p=>p.date.startsWith(m))));
  const by={date:(a,b)=>a.perfs[0].date.localeCompare(b.perfs[0].date),rating:(a,b)=>b.rating-a.rating,
   priceAsc:(a,b)=>a.base-b.base,priceDesc:(a,b)=>b.base-a.base,title:(a,b)=>a.title.localeCompare(b.title)};
  out.sort(by[sort]);
  $('#countLine').textContent=out.length?`Showing ${out.length} production${out.length>1?'s':''}`:'';
  $('#results').className=listView?'grid listview':'grid';
  $('#results').innerHTML=out.length?out.map(posterCard).join('')
   :`<div class="empty" style="grid-column:1/-1"><h3>No productions match that search</h3>
     <p>Try a different genre or month — or clear the search to see the full season.</p>
     <button class="btn ghost" id="clearBtn">Clear all filters</button></div>`;
  bindSaves($('#results'));
  const cb=$('#clearBtn');if(cb)cb.onclick=()=>{$('#q').value='';$('#fGenre').selectedIndex=0;
   $('#fVenue').selectedIndex=0;$('#fMonth').selectedIndex=0;draw()}};
 ['q','fGenre','fVenue','fMonth','fSort'].forEach(id=>{$('#'+id).addEventListener('input',draw);
  $('#'+id).addEventListener('change',draw)});
 $('#viewBtn').onclick=()=>{listView=!listView;$('#viewBtn').textContent=listView?'▦ Grid':'☰ List';draw()};
 draw();bindNewsletter()}

/* ---------- show detail ---------- */
function pageShow(){const s=showById(qs('id'))||SHOWS[0];
 const revs=allReviews(s.id);const avg=revs.length?(revs.reduce((a,r)=>a+r.stars,0)/revs.length):s.rating;
 const similar=SHOWS.filter(x=>x.id!==s.id&&(x.genre===s.genre||x.venue===s.venue)).slice(0,3);
 const saved=savedIds().includes(s.id);
 render('shows.html',`
 <div class="showhero"><img class="bg" src="${img(s.img)}" alt="${esc(s.title)}">
 <div class="shade"></div><div class="wrap">
 <span class="eyebrow">${s.genre} · ${s.venue} · ${s.tag}</span><h1>${esc(s.title)}</h1>
 <p style="max-width:620px;color:#efdfc2">${esc(s.writer)} · Directed by ${esc(s.director)}</p>
 <div class="facts"><div><b>${s.runtime}</b><span>Running time</span></div>
 <div><b>${s.interval}</b><span>Interval</span></div><div><b>Ages ${s.age}</b><span>Guidance</span></div>
 <div><b>${s.lang}</b><span>Language</span></div>
 <div><b><span class="stars">${stars(avg)}</span> ${avg.toFixed(1)}</b><span>${s.rcount+revs.filter(r=>!r.seed).length} audience reviews</span></div></div>
 <p style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#performances">Book tickets</a>
 <button class="btn ghost" data-save="${s.id}">${saved?'♥ Saved':'♡ Save for later'}</button></p>
 </div></div>
 <section class="tight"><div class="wrap"><div class="split"><div>
 <h2>About this production</h2><p>${esc(s.syn)}</p>
 <p class="mut">${esc(HALLS[s.venue].desc)}</p>
 <h2 style="margin-top:34px">Cast</h2><div class="castgrid">
 ${s.cast.map(c=>`<div class="c"><b>${esc(c[0])}</b><br><span class="mut">as ${esc(c[1])}</span></div>`).join('')}</div>
 <h2 style="margin-top:34px">Creative team</h2>
 <div class="kv"><span>Writer / Creator</span><b>${esc(s.writer)}</b></div>
 <div class="kv"><span>Director</span><b>${esc(s.director)}</b></div>
 <div class="kv"><span>Set &amp; Lighting</span><b>StageLight Design Studio</b></div>
 <div class="kv"><span>Costume</span><b>Sharmin Akter &amp; team</b></div>
 <div class="kv"><span>Producer</span><b>StageLight Theatre Trust</b></div>
 <h2 style="margin-top:38px" id="reviews">Audience reviews</h2>
 <div id="revList">${revs.map(r=>`<div class="review"><span class="stars">${stars(r.stars)}</span>
  <p>“${esc(r.text)}”</p><p class="mut small">— ${esc(r.name)}${r.date?' · '+fmtDate(r.date):''}</p></div>`).join('')}</div>
 <div class="card"><h3>Write a review</h3>
 <form id="revForm"><div class="field"><label for="revName">Your name</label>
 <input id="revName" value="${me()?esc(me().name):''}"></div>
 <div class="field" style="margin-top:12px"><label for="revStars">Your rating</label>
 <select id="revStars"><option value="5">★★★★★ — Unforgettable</option><option value="4">★★★★☆ — Wonderful</option>
 <option value="3">★★★☆☆ — Enjoyable</option><option value="2">★★☆☆☆ — Mixed</option><option value="1">★☆☆☆☆ — Not for me</option></select></div>
 <div class="field" style="margin-top:12px"><label for="revText">Your review</label>
 <textarea id="revText" rows="4"></textarea></div><div class="err" id="revErr"></div>
 <button class="btn" type="submit">Publish review</button></form></div>
 </div>
 <aside><div class="card" id="performances"><h3>Performances</h3>
 <p class="mut small">Prices: Balcony ${bdt(seatPrice(s,'balcony'))} · Stalls ${bdt(seatPrice(s,'stalls'))} · Boxes ${bdt(seatPrice(s,'box'))}</p>
 ${s.perfs.map(p=>{const left=seatsLeft(s,p);return `<div class="perf"><div><b>${fmtDate(p.date)}</b><br>
 <span class="mut">${p.time} · ${s.venue}</span><br>
 <span class="${left<40?'gold':'mut'} small">${left===0?'Sold out':left<40?'Only '+left+' seats left':left+' seats available'}</span></div>
 ${left===0?'<button class="btn small" disabled>Sold out</button>':
 `<a class="btn small" href="booking.html?show=${s.id}&date=${p.date}&time=${encodeURIComponent(p.time)}">Choose seats</a>`}
 </div>`}).join('')}
 <p class="mut small" style="margin-top:14px">Members save up to 25% and book a week early. <a href="membership.html">Join from ৳2,500/year</a>.</p>
 </div></aside></div>
 <h2 style="margin-top:44px">You may also enjoy</h2>
 <div class="grid">${similar.map(posterCard).join('')}</div>
 </div></section>${newsletterBlock()}`);
 bindSaves();bindNewsletter();
 $('#revForm').onsubmit=e=>{e.preventDefault();
  const name=$('#revName').value.trim(),text=$('#revText').value.trim(),st=Number($('#revStars').value);
  if(name.length<2||text.length<10){$('#revErr').textContent='Please add your name and a review of at least 10 characters.';return}
  const all=store.get('reviews',[]);all.push({showId:s.id,name,stars:st,text,date:new Date().toISOString().slice(0,10),email:session()||''});
  store.set('reviews',all);toast('Thank you — your review is published below.');pageShow();
  setTimeout(()=>{const el=$('#reviews');if(el)el.scrollIntoView()},50)}}

/* ---------- seat booking ---------- */
function pageBooking(){const s=showById(qs('show'))||SHOWS[0];
 const perf=s.perfs.find(p=>p.date===qs('date')&&p.time===qs('time'))||s.perfs[0];
 const plan=seatPlan(s),booked=bookedSeatIds(s.id,perf.date,perf.time);
 const picked=new Set();
 const rowsFor=sec=>{const rows={};plan.filter(x=>x.sec===sec).forEach(x=>{(rows[x.row]=rows[x.row]||[]).push(x)});return rows};
 const seatBtn=x=>{const sold=isSold(s,perf,x,booked);
  return `<button type="button" class="seat ${x.sec==='box'?'box':''} ${sold?'sold':''}" data-seat="${x.id}"
   ${sold?'disabled':''} title="${x.sec==='box'?x.label:SECTIONS.find(z=>z.id===x.sec).name+' '+x.label} — ${sold?'Sold':bdt(seatPrice(s,x.sec))}">${x.sec==='box'?x.n:x.n}</button>`};
 const sectionHtml=secId=>{const sec=SECTIONS.find(z=>z.id===secId);const rows=rowsFor(secId);
  return `<div class="seatsec"><h3>${sec.name} — ${bdt(seatPrice(s,secId))} per seat</h3>
  ${Object.keys(rows).sort().map(r=>`<div class="seatrow"><span class="rl">${secId==='box'?(r==='L'?'◀':'▶'):r}</span>
   ${rows[r].map((x,i)=>`${secId!=='box'&&i===8?'<span class="aisle"></span>':''}${seatBtn(x)}`).join('')}
   <span class="rl">${secId==='box'?(r==='L'?'Box L':'Box R'):r}</span></div>`).join('')}</div>`};
 render('shows.html',`<section class="tight"><div class="wrap">
 <span class="eyebrow">Choose your seats</span><h1 style="font-size:clamp(1.8rem,4vw,2.8rem)">${esc(s.title)}</h1>
 <p class="mut">${fmtDate(perf.date)} · ${perf.time} · ${s.venue}, StageLight Theatre, Bailey Road ·
 <a href="show.html?id=${s.id}">Change performance</a></p>
 <div class="split"><div class="card">
 <div class="stagebar">S T A G E</div>
 ${sectionHtml('stalls')}${sectionHtml('balcony')}${sectionHtml('box')}
 <div class="legend"><span><i style="background:var(--seat)"></i>Available</span>
 <span><i style="background:var(--gold)"></i>Your seats</span>
 <span><i style="background:#8a5a2b"></i>Boxes</span>
 <span><i style="background:#3a3a3a"></i>Sold</span></div>
 <p class="mut small" style="text-align:center">Stalls rows run A (closest to the stage) to ${String.fromCharCode(64+HALLS[s.venue].stalls)}. Wheelchair spaces are at the rear of the stalls — call the box office and we will seat your party together.</p>
 </div>
 <aside><div class="card"><h3>Your order</h3><div id="orderBox"></div>
 <button class="btn" id="toCheckout" style="width:100%;margin-top:16px" disabled>Continue to checkout</button>
 <p class="mut small">Seats are held for you through checkout. No booking fee, ever.</p></div></aside>
 </div></div></section>`);
 const drawOrder=()=>{const seats=plan.filter(x=>picked.has(x.id));
  const total=seats.reduce((a,x)=>a+seatPrice(s,x.sec),0);
  $('#orderBox').innerHTML=seats.length?seats.map(x=>`<div class="kv"><span>${x.sec==='box'?x.label:SECTIONS.find(z=>z.id===x.sec).name+' '+x.label}</span><b>${bdt(seatPrice(s,x.sec))}</b></div>`).join('')
   +`<div class="kv" style="font-size:1.1rem"><span>Total</span><b class="gold">${bdt(total)}</b></div>`
   :'<p class="mut">Tap seats on the plan to add them here. Up to 10 seats per booking online; for larger parties call the box office.</p>';
  $('#toCheckout').disabled=!seats.length;
  $('#toCheckout').textContent=seats.length?`Continue — ${seats.length} seat${seats.length>1?'s':''}, ${bdt(total)}`:'Continue to checkout'};
 $$('.seat:not(.sold)').forEach(b=>b.onclick=()=>{const id=b.dataset.seat;
  if(picked.has(id)){picked.delete(id);b.classList.remove('picked')}
  else{if(picked.size>=10){toast('Online bookings are limited to 10 seats — call us for a larger party.');return}
   picked.add(id);b.classList.add('picked')}drawOrder()});
 $('#toCheckout').onclick=()=>{const seats=plan.filter(x=>picked.has(x.id))
   .map(x=>({id:x.id,sec:x.sec,label:x.sec==='box'?x.label:SECTIONS.find(z=>z.id===x.sec).name+' '+x.label,price:seatPrice(s,x.sec)}));
  store.set('hold',{showId:s.id,date:perf.date,time:perf.time,seats,heldAt:Date.now()});
  location.href='checkout.html'};
 drawOrder()}

/* ---------- checkout ---------- */
function pageCheckout(){const hold=store.get('hold',null);
 if(!hold||!hold.seats||!hold.seats.length){render('shows.html',`<section><div class="wrap"><div class="empty">
  <h1>No seats held yet</h1><p>Choose a production and pick your seats first — they will be held here while you check out.</p>
  <a class="btn" href="shows.html">Browse what\u2019s on</a></div></div></section>`);return}
 const s=showById(hold.showId);const u=me();
 const member=store.get('membership_'+(session()||'guest'),null);
 let promo=0,payMethod='bKash';
 render('shows.html',`<section class="tight"><div class="wrap">
 <span class="eyebrow">Checkout</span><h1 style="font-size:clamp(1.8rem,4vw,2.8rem)">Complete your booking</h1>
 <div class="split"><div class="card"><h3>Your details</h3>
 <form id="coForm" novalidate>
 <div class="field"><label for="coName">Full name</label><input id="coName" value="${u?esc(u.name):''}"></div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px">
 <div class="field"><label for="coEmail">Email for e-tickets</label><input id="coEmail" type="email" value="${u?esc(u.email):''}"></div>
 <div class="field"><label for="coPhone">Mobile (bKash/Nagad number)</label><input id="coPhone" value="${u?esc(u.phone||''):''}"></div></div>
 <h3 style="margin-top:26px">Payment</h3>
 <div class="payopts" id="payOpts">${['bKash','Nagad','Card'].map(m=>`<div class="payopt ${m==='bKash'?'on':''}" data-pay="${m}">${m==='Card'?'Debit / Credit Card':m}</div>`).join('')}</div>
 <div id="payFields" style="margin-top:16px"></div>
 <div class="err" id="coErr"></div>
 <button class="btn" type="submit" style="width:100%;margin-top:8px" id="payBtn">Pay &amp; confirm booking</button>
 <p class="mut small">E-tickets are issued instantly to your email and saved in My StageLight. Exchanges are free up to 48 hours before curtain-up.</p>
 </form></div>
 <aside><div class="card"><h3>Order summary</h3>
 <p><b class="serif" style="font-size:1.15rem">${esc(s.title)}</b><br>
 <span class="mut">${fmtDate(hold.date)} · ${hold.time}<br>${s.venue}, StageLight Theatre</span></p>
 ${hold.seats.map(x=>`<div class="kv"><span>${esc(x.label)}</span><b>${bdt(x.price)}</b></div>`).join('')}
 <div class="field" style="margin-top:16px"><label for="promo">Promo code</label>
 <div style="display:flex;gap:8px"><input id="promo" style="flex:1"><button class="btn ghost small" type="button" id="promoBtn">Apply</button></div>
 <span class="mut small">Try STAGE10 for 10% off this season.</span><div class="err" id="promoErr"></div></div>
 <div id="totals" style="margin-top:10px"></div>
 </div></aside></div></div></section>
 <div class="modal" id="doneModal"><div class="box" id="doneBox"></div></div>`);
 const subtotal=hold.seats.reduce((a,x)=>a+x.price,0);
 const memberOff=member?Math.round(subtotal*(member.discount||0)):0;
 const drawTotals=()=>{const promoOff=Math.round((subtotal-memberOff)*promo);
  const total=subtotal-memberOff-promoOff;
  $('#totals').innerHTML=`<div class="kv"><span>Subtotal</span><b>${bdt(subtotal)}</b></div>
  ${memberOff?`<div class="kv"><span>${esc(member.tier)} member saving</span><b class="gold">−${bdt(memberOff)}</b></div>`:''}
  ${promoOff?`<div class="kv"><span>Promo STAGE10</span><b class="gold">−${bdt(promoOff)}</b></div>`:''}
  <div class="kv" style="font-size:1.15rem"><span>Total to pay</span><b class="gold">${bdt(total)}</b></div>`;
  $('#payBtn').textContent='Pay '+bdt(total)+' & confirm booking';return total};
 const drawPay=()=>{$('#payFields').innerHTML=payMethod==='Card'
  ?`<div class="field"><label for="cardNo">Card number</label><input id="cardNo" inputmode="numeric" autocomplete="cc-number"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px">
    <div class="field"><label for="cardExp">Expiry (MM/YY)</label><input id="cardExp"></div>
    <div class="field"><label for="cardCvc">Security code</label><input id="cardCvc" inputmode="numeric" maxlength="4"></div></div>`
  :`<p class="mut">You will receive a ${payMethod} payment request on the mobile number above. Approve it with your ${payMethod} PIN to confirm — we never see your PIN.</p>`};
 $$('#payOpts .payopt').forEach(el=>el.onclick=()=>{payMethod=el.dataset.pay;
  $$('#payOpts .payopt').forEach(x=>x.classList.toggle('on',x===el));drawPay()});
 $('#promoBtn').onclick=()=>{const code=$('#promo').value.trim().toUpperCase();
  if(code==='STAGE10'){promo=.10;$('#promoErr').textContent='';toast('STAGE10 applied — 10% off.')}
  else{promo=0;$('#promoErr').textContent='That code is not valid for this booking.'}drawTotals()};
 drawPay();drawTotals();
 $('#coForm').onsubmit=e=>{e.preventDefault();
  const name=$('#coName').value.trim(),email=$('#coEmail').value.trim(),phone=$('#coPhone').value.trim();
  let err='';
  if(name.length<3)err='Please enter the name for the booking.';
  else if(!validEmail(email))err='Please enter a valid email for your e-tickets.';
  else if(!validPhone(phone))err='Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).';
  else if(payMethod==='Card'){const no=($('#cardNo').value||'').replace(/\D/g,'');
   const exp=$('#cardExp').value.trim(),cvc=$('#cardCvc').value.trim();
   if(no.length<15||no.length>16)err='Please enter a valid 15–16 digit card number.';
   else if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp))err='Card expiry must be MM/YY.';
   else if(!/^\d{3,4}$/.test(cvc))err='Please enter the 3–4 digit security code.'}
  if(err){$('#coErr').textContent=err;return}
  $('#coErr').textContent='';
  const total=drawTotals();const ref='SL'+Math.random().toString(36).slice(2,8).toUpperCase();
  const booking={ref,showId:s.id,title:s.title,venue:s.venue,date:hold.date,time:hold.time,
   seats:hold.seats,total,payMethod,name,email,phone,status:'confirmed',
   bookedAt:new Date().toISOString(),owner:session()||email};
  const all=store.get('bookings',[]);all.push(booking);store.set('bookings',all);
  store.set('hold',null);
  $('#doneBox').innerHTML=`<span class="eyebrow">Booking confirmed</span>
  <h2>See you at the theatre, ${esc(name.split(' ')[0])}.</h2>
  <div class="ticket"><div class="ref">${ref}</div>
  <p><b>${esc(s.title)}</b><br>${fmtDate(hold.date)} · ${hold.time} · ${s.venue}<br>
  Seats: ${hold.seats.map(x=>esc(x.label)).join(', ')}<br>
  Paid ${bdt(total)} by ${payMethod}</p></div>
  <p class="mut">E-tickets are on their way to ${esc(email)}. Arrive 30 minutes before curtain-up; latecomers are seated at a suitable break.</p>
  <p style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="dashboard.html">View my tickets</a>
  <a class="btn ghost" href="shows.html">Browse more shows</a></p>`;
  $('#doneModal').classList.add('open')}}

/* ---------- membership ---------- */
const TIERS=[
 {id:'friend',name:'Friend',price:2500,discount:.10,perks:['10% off every ticket','Priority booking 3 days before public sale','Free exchanges up to 48 hours before curtain','Monthly Prompt Book letter with rush-ticket alerts']},
 {id:'patron',name:'Patron',price:6000,discount:.20,hot:true,perks:['20% off every ticket','Priority booking 7 days before public sale','2 guest passes each season','Invitations to open rehearsals','Free programme at every visit']},
 {id:'benefactor',name:'Benefactor',price:15000,discount:.25,perks:['25% off every ticket','Priority booking 10 days before public sale','6 guest passes each season','First-night invitations &amp; cast receptions','Your name in every programme','Backstage tour for four']}];
function pageMembership(){const cur=store.get('membership_'+(session()||'guest'),null);
 render('membership.html',`<section class="tight"><div class="wrap">
 <span class="eyebrow">Membership</span><h1>Join the company of regulars</h1>
 <p class="mut" style="max-width:700px">More than 4,200 Dhaka theatre-lovers book first and pay less as StageLight members. Your discount applies automatically at checkout, and every membership funds our youth theatre and new-writing prize.</p>
 ${cur?`<div class="card" style="border-color:var(--gold)"><h3>You are a ${esc(cur.tier)} member</h3>
 <p class="mut">Member since ${fmtDate(cur.since)} · ${Math.round(cur.discount*100)}% off every ticket, applied automatically at checkout. Renewal reminder by email before ${fmtDate(cur.until)}.</p></div>`:''}
 <div class="tiers" style="margin-top:26px">${TIERS.map(t=>`<div class="tier ${t.hot?'hot':''}">
 ${t.hot?'<span class="chip">Most popular</span>':''}<h3>${t.name}</h3>
 <div class="amt">${bdt(t.price)}<span class="small mut"> / year</span></div>
 <ul>${t.perks.map(p=>`<li>${p}</li>`).join('')}</ul>
 <button class="btn ${t.hot?'':'ghost'}" data-join="${t.id}" style="width:100%">${cur&&cur.tier===t.name?'Current tier':'Join as '+t.name}</button>
 </div>`).join('')}</div>
 <div class="split" style="margin-top:40px"><div class="card">
 <h3>Does membership pay off for you?</h3>
 <p class="mut">Tell us how often you come and your usual seat — we will do the maths honestly.</p>
 <div class="field"><label for="calcTier">Tier</label><select id="calcTier">${TIERS.map(t=>`<option value="${t.id}">${t.name} — ${bdt(t.price)}/year, ${Math.round(t.discount*100)}% off</option>`).join('')}</select></div>
 <div class="field" style="margin-top:14px"><label for="calcVisits">Visits per year: <b id="calcVisitsVal">6</b></label>
 <input type="range" id="calcVisits" min="1" max="24" value="6"></div>
 <div class="field" style="margin-top:14px"><label for="calcSeats">Seats per visit</label>
 <select id="calcSeats"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></div>
 <div class="field" style="margin-top:14px"><label for="calcPrice">Usual ticket price (৳)</label>
 <input type="number" id="calcPrice" value="800" min="200" step="50"></div>
 <div id="calcOut" style="margin-top:18px"></div></div>
 <img src="${img('audience-aisle.jpg')}" alt="Audience taking their seats in the Grand Hall" style="border-radius:14px;border:1px solid var(--line);height:100%;object-fit:cover">
 </div></div></section>${newsletterBlock()}`);
 const calc=()=>{const t=TIERS.find(x=>x.id===$('#calcTier').value);
  const visits=Number($('#calcVisits').value),seats=Number($('#calcSeats').value),
   price=Math.max(0,Number($('#calcPrice').value)||0);
  $('#calcVisitsVal').textContent=visits;
  const saving=Math.round(visits*seats*price*t.discount),net=saving-t.price;
  const breakeven=Math.ceil(t.price/(seats*price*t.discount||1));
  $('#calcOut').innerHTML=`<div class="kv"><span>Ticket savings a year</span><b>${bdt(saving)}</b></div>
  <div class="kv"><span>Membership</span><b>−${bdt(t.price)}</b></div>
  <div class="kv" style="font-size:1.1rem"><span>${net>=0?'You come out ahead by':'Shortfall before perks'}</span>
  <b class="gold">${bdt(Math.abs(net))}</b></div>
  <p class="mut small">${net>=0?`Membership pays for itself by visit ${breakeven} — everything after that is pure saving, before guest passes and priority booking.`
   :`At this pace the discount alone does not cover the fee; it breaks even around visit ${breakeven}. Priority booking and guest passes may still tip it for you.`}</p>`};
 ['calcTier','calcVisits','calcSeats','calcPrice'].forEach(id=>$('#'+id).addEventListener('input',calc));calc();
 $$('[data-join]').forEach(b=>b.onclick=()=>{const t=TIERS.find(x=>x.id===b.dataset.join);
  if(!me()){toast('Create a free account first, then choose your tier — it takes a minute.');
   setTimeout(()=>location.href='signup.html?next=membership.html',900);return}
  const now=new Date(),until=new Date(now);until.setFullYear(until.getFullYear()+1);
  store.set('membership_'+session(),{tier:t.name,discount:t.discount,price:t.price,
   since:now.toISOString().slice(0,10),until:until.toISOString().slice(0,10)});
  toast(`Welcome, ${t.name} member — ${Math.round(t.discount*100)}% off now applies at checkout.`);
  pageMembership()});
 bindNewsletter()}

/* ---------- about / contact / faq ---------- */
function pageAbout(){render('about.html',`
 <div class="showhero"><img class="bg" src="${img('hall-ornate.jpg')}" alt="The gilded interior of the StageLight Grand Hall">
 <div class="shade"></div><div class="wrap"><span class="eyebrow">About StageLight</span>
 <h1>A Bailey Road institution<br>since 1998</h1>
 <p style="max-width:620px;color:#efdfc2">Founded by a company of twelve actors in a rented rehearsal room above a Bailey Road bookshop, StageLight now stages twelve productions a season across three stages — and still believes the best seat in Dhaka costs less than a family pizza.</p>
 </div></div>
 <section class="tight"><div class="wrap">
 <div class="stats" style="margin-bottom:36px">
 <div><b>1998</b><span>Founded</span></div><div><b>340+</b><span>Productions staged</span></div>
 <div><b>1.9M</b><span>Audience members</span></div><div><b>4,200</b><span>Members</span></div></div>
 <h2>Our three stages</h2><div class="grid3">
 ${[['Grand Hall','hall-balcony.jpg'],['Studio Theatre','stage-chairs-blue.jpg'],['Rooftop Stage','stage-colour-beams.jpg']]
  .map(h=>`<article class="poster"><div class="ph"><img src="${img(h[1])}" alt="${h[0]} at StageLight Theatre"></div>
  <div class="bd"><h3>${h[0]}</h3><p class="meta">${HALLS[h[0]].desc}</p>
  <p class="meta"><b>${HALLS[h[0]].cap} seats</b> · stalls, balcony &amp; boxes</p></div></article>`).join('')}
 </div>
 <h2 style="margin-top:44px">The company</h2>
 <div class="castgrid">${[['Nasrin Sultana','Resident Actor'],['Debjani Roy','Artistic Director'],
  ['Rezaul Karim Shanto','Associate Director'],['Ananya Bhattacharjee','Head of Dance'],
  ['Partha Barua','Musical Director'],['Laila Ferdous','Head of New Writing'],
  ['Sharmin Akter','Head of Costume'],['Imran Feroz','Composer in Residence']]
  .map(p=>`<div class="c"><b>${p[0]}</b><br><span class="mut">${p[1]}</span></div>`).join('')}</div>
 <h2 style="margin-top:44px">Behind the curtain</h2>
 <div class="gallery">
 ${[['actors-rehearsal.jpg','Rehearsals for the new season'],['stage-ladders.jpg','Set build in the Grand Hall'],
  ['backstage-lights.jpg','Half-hour call, backstage'],['pointe-shoes.jpg','Ballet company class'],
  ['orchestra.jpg','The StageLight Orchestra'],['curtain-silk.jpg','The house curtain, woven in Narayanganj'],
  ['actors-dim-rehearsal.jpg','Company rehearsal, Studio Theatre'],['hall-wooden.jpg','Original 1998 seating, restored'],
  ['hall-victorian.jpg','The proscenium arch'],['seats-dim.jpg','House lights to half'],
  ['stage-red-spots.jpg','Red wash for The Night Train']]
  .map(g=>`<figure><img src="${img(g[0])}" alt="${g[1]}"><figcaption>${g[1]}</figcaption></figure>`).join('')}
 </div></div></section>${newsletterBlock()}`);bindNewsletter()}

function pageContact(){render('contact.html',`<section class="tight"><div class="wrap">
 <span class="eyebrow">Contact &amp; box office</span><h1>Find us on Bailey Road</h1>
 <div class="split"><div class="card"><h3>Send us a message</h3>
 <form id="ctForm" novalidate>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
 <div class="field"><label for="ctName">Your name</label><input id="ctName" value="${me()?esc(me().name):''}"></div>
 <div class="field"><label for="ctEmail">Email</label><input id="ctEmail" type="email" value="${me()?esc(me().email):''}"></div></div>
 <div class="field" style="margin-top:14px"><label for="ctTopic">Topic</label>
 <select id="ctTopic"><option>Tickets &amp; exchanges</option><option>Group &amp; school bookings</option>
 <option>Membership</option><option>Accessibility</option><option>Hiring our stages</option><option>Something else</option></select></div>
 <div class="field" style="margin-top:14px"><label for="ctMsg">Message</label><textarea id="ctMsg" rows="5"></textarea></div>
 <div class="err" id="ctErr"></div><button class="btn" type="submit">Send message</button>
 <p class="mut small">We reply within one working day — usually much faster on performance days.</p></form></div>
 <aside><img src="${img('audience-silhouette.jpg')}" alt="The Grand Hall curtain before a performance" style="border-radius:14px;border:1px solid var(--line);margin-bottom:18px">
 <div class="card"><h3>Box office</h3>
 <div class="kv"><span>Address</span><b>27 Bailey Road, Dhaka 1000</b></div>
 <div class="kv"><span>Phone</span><b><a href="tel:+880241057788">+880 2-4105-7788</a></b></div>
 <div class="kv"><span>Email</span><b><a href="mailto:boxoffice@stagelighttheatre.com.bd">boxoffice@stagelighttheatre.com.bd</a></b></div>
 <div class="kv"><span>Hours</span><b>Daily 10:00 AM – 8:00 PM</b></div>
 <div class="kv"><span>Getting here</span><b>Shantinagar bus stop, 3 min walk</b></div>
 <p class="mut small">Between Shantinagar and Kakrail, opposite the Bailey Road food street. Rickshaw and CNG stands at both corners; limited parking behind the theatre from 5 PM.</p>
 </div></aside></div></div></section>${newsletterBlock()}`);
 bindNewsletter();
 $('#ctForm').onsubmit=e=>{e.preventDefault();
  const name=$('#ctName').value.trim(),email=$('#ctEmail').value.trim(),msg=$('#ctMsg').value.trim();
  if(name.length<2||!validEmail(email)||msg.length<10){
   $('#ctErr').textContent='Please add your name, a valid email and a message of at least 10 characters.';return}
  const all=store.get('messages',[]);all.push({name,email,topic:$('#ctTopic').value,msg,at:new Date().toISOString()});
  store.set('messages',all);$('#ctErr').textContent='';e.target.reset();
  toast('Message sent — the box office will reply within one working day.')}} 

const FAQS=[
['How do I book tickets?','Choose a production on the What\u2019s On page, pick a performance, then select your exact seats on the plan. Pay by bKash, Nagad or card and your e-tickets arrive by email instantly. You can also book at the box office, 27 Bailey Road, daily 10 AM–8 PM.'],
['Can I exchange or refund my tickets?','Exchanges to another performance of the same production are free up to 48 hours before curtain-up, subject to availability. Refunds are offered if a performance is cancelled; otherwise tickets can be credited to your account for a future visit. Members exchange free at any time.'],
['What time should I arrive?','Doors open 45 minutes before curtain-up and the auditorium 30 minutes before. Latecomers are seated at a suitable break, which may mean watching the first scene from the rear of the stalls.'],
['Is there an age limit?','Each production page shows its age guidance. Babes in arms are welcome at family shows; for other productions every audience member needs their own seat. Children under 5 are not admitted to evening performances.'],
['Do you offer group or school discounts?','Groups of 10 or more save 15%, and school parties of 20 or more save 25% with a free teacher seat per 10 students. Email groups@stagelighttheatre.com.bd and we will reserve seats while you organise payment.'],
['Is the theatre accessible?','The Grand Hall stalls and Studio Theatre are step-free, with wheelchair spaces at the rear of the stalls and an accessible toilet on the ground floor. Hearing loops are fitted in all three halls. Call the box office and we will seat your party together.'],
['What does membership include?','Priority booking before the public, 10–25% off every ticket depending on tier, free exchanges, guest passes and invitations to rehearsals and first nights. See the Membership page for tiers and an honest savings calculator.'],
['Can I use a promo code?','Yes — enter your code at checkout and the discount applies instantly. This season, STAGE10 takes 10% off any booking. Member discounts and promo codes can be combined.']];
function pageFaq(){render('faq.html',`<section class="tight"><div class="wrap" style="max-width:860px">
 <span class="eyebrow">Good to know</span><h1>Frequently asked questions</h1>
 ${FAQS.map((f,i)=>`<div class="acc ${i===0?'open':''}"><button type="button">${f[0]}<span>${i===0?'−':'+'}</span></button>
 <div class="body"><p class="mut">${f[1]}</p></div></div>`).join('')}
 <div class="card" style="margin-top:26px"><h3>Still curious?</h3>
 <p class="mut">The box office knows everything — call <a href="tel:+880241057788">+880 2-4105-7788</a> or send us a message.</p>
 <a class="btn" href="contact.html">Contact the box office</a></div>
 </div></section>${newsletterBlock()}`);bindNewsletter();
 $$('.acc button').forEach(b=>b.onclick=()=>{const acc=b.parentElement,open=acc.classList.contains('open');
  $$('.acc').forEach(a=>{a.classList.remove('open');a.querySelector('button span').textContent='+'});
  if(!open){acc.classList.add('open');b.querySelector('span').textContent='−'}})}

/* ---------- auth pages ---------- */
function authShell(page,title,sub,formHtml,sideImg){render(page,`<section class="tight"><div class="wrap">
 <div class="split"><div class="card"><span class="eyebrow">StageLight account</span>
 <h1 style="font-size:2.2rem">${title}</h1><p class="mut">${sub}</p>${formHtml}</div>
 <img src="${img(sideImg)}" alt="Inside the StageLight Theatre" style="border-radius:14px;border:1px solid var(--line);height:100%;object-fit:cover;min-height:340px">
 </div></div></section>`)}
function pageLogin(){authShell('login.html','Welcome back','Sign in for your tickets, saved shows and member prices.',
 `<form id="liForm" novalidate>
 <div class="field"><label for="liEmail">Email</label><input id="liEmail" type="email" autocomplete="email"></div>
 <div class="field" style="margin-top:14px"><label for="liPass">Password</label><input id="liPass" type="password" autocomplete="current-password"></div>
 <div class="err" id="liErr"></div><button class="btn" type="submit" style="width:100%">Sign in</button>
 <p class="mut small">New to StageLight? <a href="signup.html">Create a free account</a> ·
 <a href="forgot.html">Forgot your password?</a></p></form>`,'seats-red-rows.jpg');
 $('#liForm').onsubmit=e=>{e.preventDefault();
  const email=$('#liEmail').value.trim().toLowerCase(),pw=$('#liPass').value;
  const u=users().find(x=>x.email===email);
  if(!u||passHash(pw,u.salt)!==u.hash){$('#liErr').textContent='That email and password do not match an account. Check both and try again.';return}
  store.set('session',email);toast('Welcome back, '+u.name.split(' ')[0]+'.');
  setTimeout(()=>location.href=qs('next')||'dashboard.html',500)}}
function pageSignup(){authShell('signup.html','Create your account','Faster checkout, saved shows, ticket history and member offers — free, forever.',
 `<form id="suForm" novalidate>
 <div class="field"><label for="suName">Full name</label><input id="suName" autocomplete="name"></div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px">
 <div class="field"><label for="suEmail">Email</label><input id="suEmail" type="email" autocomplete="email"></div>
 <div class="field"><label for="suPhone">Mobile</label><input id="suPhone" autocomplete="tel"></div></div>
 <div class="field" style="margin-top:14px"><label for="suPass">Choose a password (8+ characters)</label>
 <input id="suPass" type="password" autocomplete="new-password"></div>
 <div class="err" id="suErr"></div><button class="btn" type="submit" style="width:100%">Create account</button>
 <p class="mut small">Already registered? <a href="login.html">Sign in</a></p></form>`,'curtain-copy.jpg');
 $('#suForm').onsubmit=e=>{e.preventDefault();
  const name=$('#suName').value.trim(),email=$('#suEmail').value.trim().toLowerCase(),
   phone=$('#suPhone').value.trim(),pw=$('#suPass').value;
  let err='';
  if(name.length<3)err='Please enter your full name.';
  else if(!validEmail(email))err='Please enter a valid email address.';
  else if(!validPhone(phone))err='Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).';
  else if(pw.length<8)err='Your password needs at least 8 characters.';
  else if(users().some(x=>x.email===email))err='An account with that email already exists — try signing in.';
  if(err){$('#suErr').textContent=err;return}
  const salt=Math.random().toString(36).slice(2,12);
  saveUser({name,email,phone,salt,hash:passHash(pw,salt),joined:new Date().toISOString().slice(0,10)});
  /* carry guest saves into the new account */
  const guest=store.get('saved_guest',[]);if(guest.length)store.set('saved_'+email,guest);
  store.set('session',email);toast('Account created — welcome to StageLight, '+name.split(' ')[0]+'.');
  setTimeout(()=>location.href=qs('next')||'dashboard.html',600)}}
function pageForgot(){authShell('forgot.html','Reset your password','Enter your account email and a new password. For your security we will ask you to confirm the mobile number on the account.',
 `<form id="fgForm" novalidate>
 <div class="field"><label for="fgEmail">Account email</label><input id="fgEmail" type="email"></div>
 <div class="field" style="margin-top:14px"><label for="fgPhone">Mobile on the account</label><input id="fgPhone"></div>
 <div class="field" style="margin-top:14px"><label for="fgPass">New password (8+ characters)</label>
 <input id="fgPass" type="password" autocomplete="new-password"></div>
 <div class="err" id="fgErr"></div><button class="btn" type="submit" style="width:100%">Set new password</button>
 <p class="mut small">Remembered it? <a href="login.html">Sign in</a></p></form>`,'stage-mic-curtain.jpg');
 $('#fgForm').onsubmit=e=>{e.preventDefault();
  const email=$('#fgEmail').value.trim().toLowerCase(),phone=$('#fgPhone').value.replace(/[\s-]/g,''),
   pw=$('#fgPass').value;
  const u=users().find(x=>x.email===email);
  if(!u){$('#fgErr').textContent='No account uses that email. Check it, or create an account.';return}
  if(String(u.phone).replace(/[\s-]/g,'').slice(-11)!==phone.slice(-11)){
   $('#fgErr').textContent='That mobile number does not match the account.';return}
  if(pw.length<8){$('#fgErr').textContent='Your new password needs at least 8 characters.';return}
  u.salt=Math.random().toString(36).slice(2,12);u.hash=passHash(pw,u.salt);saveUser(u);
  toast('Password updated — sign in with your new password.');
  setTimeout(()=>location.href='login.html',700)}}

/* ---------- dashboard ---------- */
function pageDashboard(){const u=me();
 if(!u){render('dashboard.html',`<section><div class="wrap"><div class="empty">
 <h1>Sign in to see your StageLight</h1><p>Your tickets, saved shows and reviews live here.</p>
 <p><a class="btn" href="login.html?next=dashboard.html">Sign in</a>
 <a class="btn ghost" href="signup.html?next=dashboard.html">Create account</a></p></div></div></section>`);return}
 const bookings=store.get('bookings',[]).filter(b=>b.owner===u.email||b.email===u.email)
  .sort((a,b)=>b.bookedAt.localeCompare(a.bookedAt));
 const saved=savedIds().map(showById).filter(Boolean);
 const myReviews=store.get('reviews',[]).filter(r=>r.email===u.email);
 const member=store.get('membership_'+u.email,null);
 render('dashboard.html',`<section class="tight"><div class="wrap">
 <span class="eyebrow">My StageLight</span><h1>Good evening, ${esc(u.name.split(' ')[0])}</h1>
 <p class="mut">${member?`${esc(member.tier)} member · ${Math.round(member.discount*100)}% off at checkout · renews ${fmtDate(member.until)}`
  :'Not a member yet — <a href="membership.html">join from ৳2,500/year</a> and book before the public.'}</p>
 <div class="tabs" id="dashTabs">
 <button data-tab="tickets" class="on">My tickets (${bookings.length})</button>
 <button data-tab="saved">Saved shows (${saved.length})</button>
 <button data-tab="reviews">My reviews (${myReviews.length})</button>
 <button data-tab="profile">Profile</button></div>
 <div id="dashBody"></div></div></section>`);
 const bodies={
 tickets:()=>bookings.length?bookings.map(b=>`<div class="ticket">
   <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px">
   <b class="serif" style="font-size:1.25rem">${esc(b.title)}</b><span class="ref" style="font-size:1.1rem">${b.ref}</span></div>
   <p class="mut" style="margin:6px 0">${fmtDate(b.date)} · ${b.time} · ${esc(b.venue)}<br>
   Seats: ${b.seats.map(x=>esc(x.label)).join(', ')} · Paid ${bdt(b.total)} by ${esc(b.payMethod)} ·
   Booked ${fmtDate(b.bookedAt.slice(0,10))}</p>
   <p style="margin:0"><a class="btn ghost small" href="show.html?id=${b.showId}">Production page</a></p></div>`).join('')
  +`<button class="btn ghost" id="csvBtn">Download bookings as CSV</button>`
  :`<div class="empty"><h3>No tickets yet</h3><p>Your booked seats will appear here as e-tickets.</p>
    <a class="btn" href="shows.html">Browse what\u2019s on</a></div>`,
 saved:()=>saved.length?`<div class="grid">${saved.map(posterCard).join('')}</div>`
  :`<div class="empty"><h3>Nothing saved yet</h3><p>Tap “Save” on any production to keep it here.</p>
    <a class="btn" href="shows.html">Browse what\u2019s on</a></div>`,
 reviews:()=>myReviews.length?myReviews.map(r=>{const s=showById(r.showId);
   return `<div class="review"><span class="stars">${stars(r.stars)}</span>
   <p>“${esc(r.text)}”</p><p class="mut small">on <a href="show.html?id=${s.id}">${esc(s.title)}</a> · ${fmtDate(r.date)}</p></div>`}).join('')
  :`<div class="empty"><h3>No reviews yet</h3><p>Seen something lately? Tell Dhaka what you thought from any production page.</p></div>`,
 profile:()=>`<div class="card" style="max-width:560px"><h3>Your profile</h3>
  <form id="pfForm"><div class="field"><label for="pfName">Full name</label><input id="pfName" value="${esc(u.name)}"></div>
  <div class="field" style="margin-top:14px"><label>Email (sign-in)</label><input value="${esc(u.email)}" disabled></div>
  <div class="field" style="margin-top:14px"><label for="pfPhone">Mobile</label><input id="pfPhone" value="${esc(u.phone||'')}"></div>
  <div class="err" id="pfErr"></div><button class="btn" type="submit">Save profile</button>
  <p class="mut small">Member of StageLight since ${u.joined?fmtDate(u.joined):'this season'}.</p></form></div>`};
 const showTab=t=>{$$('#dashTabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  $('#dashBody').innerHTML=bodies[t]();bindSaves($('#dashBody'));
  const csv=$('#csvBtn');if(csv)csv.onclick=()=>{
   const rows=[['Reference','Production','Venue','Date','Time','Seats','Total (BDT)','Payment','Status'],
    ...bookings.map(b=>[b.ref,b.title,b.venue,b.date,b.time,b.seats.map(x=>x.label).join(' + '),b.total,b.payMethod,b.status])];
   const text=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));
   a.download='stagelight-bookings.csv';a.click();URL.revokeObjectURL(a.href);
   toast('Bookings downloaded as CSV.')};
  const pf=$('#pfForm');if(pf)pf.onsubmit=e=>{e.preventDefault();
   const name=$('#pfName').value.trim(),phone=$('#pfPhone').value.trim();
   if(name.length<3||!validPhone(phone)){$('#pfErr').textContent='Please enter your full name and a valid mobile number.';return}
   u.name=name;u.phone=phone;saveUser(u);toast('Profile saved.');pageDashboard()}};
 $$('#dashTabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
 showTab('tickets')}

function page404(){render('404.html',`<section><div class="wrap"><div class="empty">
 <img src="${img('stage-purple.jpg')}" alt="An empty stage under purple spotlights" style="max-width:560px;margin:0 auto 24px;border-radius:14px;border:1px solid var(--line)">
 <span class="eyebrow">404</span><h1>That page has left the stage</h1>
 <p>The scene you are looking for is not in this production. The season, however, is very much on.</p>
 <p><a class="btn" href="shows.html">See what\u2019s on</a> <a class="btn ghost" href="index.html">Back to the foyer</a></p>
 </div></div></section>`)}

/* ---------- router ---------- */
const page=document.body.dataset.page||'index.html';
({ 'index.html':pageHome,'shows.html':pageShows,'show.html':pageShow,'booking.html':pageBooking,
   'checkout.html':pageCheckout,'membership.html':pageMembership,'about.html':pageAbout,
   'contact.html':pageContact,'faq.html':pageFaq,'login.html':pageLogin,'signup.html':pageSignup,
   'forgot.html':pageForgot,'dashboard.html':pageDashboard,'404.html':page404 }[page]||page404)();
