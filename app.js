import {firebaseConfig} from "./firebase-config.js";

// ---------- built-in plan (edit it in the app; see "the plan" below) ----------
const DOW=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const DOWL=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];

// The Work and Gym Week grid: [start hour, end hour, kind, label, detail]
const SCHEDULE=[
 {t:"Office",b:[[5.75,6.75,"life","Wake, breakfast, get ready"],[6.75,17,"work","Office","7 AM – 5 PM"],[17,17.5,"life","Snack + reset"],[17.5,19.5,"task","Daily tasks","2 h"],[19.5,20,"life","Pre-gym snack, pack bag"],[20,22,"gym","Gym"],[22,22.75,"life","Dinner"],[22.75,23.5,"rest","Shower, wind down"],[23.5,25,"rest","Sleep ~11:30","Up 6:45"]]},
 {t:"Home",b:[[6.75,7.25,"life","Wake, breakfast"],[7.25,8,"task","Morning tasks"],[8,16,"work","Work from home","8 AM – 4 PM"],[16,16.5,"life","Snack"],[16.5,19.5,"task","Daily tasks","Best focus block"],[19.5,20,"life","Pre-gym snack"],[20,22,"gym","Gym"],[22,22.5,"life","Dinner"],[22.5,23,"rest","Shower, wind down"],[23,25,"rest","Sleep by 11","Up 5:45"]]},
 {t:"Office",b:[[5.75,6.75,"life","Wake, breakfast, get ready"],[6.75,17,"work","Office","7 AM – 5 PM"],[17,18.5,"task","Errands + groceries"],[18.5,19.5,"life","Dinner"],[19.5,21,"task","Meal prep","Thu–Sat meals"],[21,22,"task","Kitchen cleanup + chores"],[22,23,"life","Free time"],[23,23.5,"rest","Wind down"],[23.5,25,"rest","Sleep ~11:30","Up 6:45"]]},
 {t:"Home",b:[[6.75,7.25,"life","Wake, breakfast"],[7.25,8,"task","Morning tasks"],[8,16,"work","Work from home","8 AM – 4 PM"],[16,16.5,"life","Snack"],[16.5,18.5,"task","Daily tasks","Best focus block"],[18.5,19.5,"task","Prep for Friday"],[19.5,20,"life","Pre-gym snack"],[20,22,"gym","Gym"],[22,22.5,"life","Dinner","Prepped"],[22.5,23,"rest","Shower, wind down"],[23,25,"rest","Sleep by 11","Up 5:45"]]},
 {t:"Office",b:[[5.75,6.75,"life","Wake, breakfast, get ready"],[6.75,17,"work","Office","7 AM – 5 PM"],[17,17.5,"life","Snack + reset"],[17.5,19.5,"task","Light tasks or free"],[19.5,20,"life","Pre-gym snack, pack bag"],[20,22,"gym","Gym"],[22,23,"life","Dinner"],[23,25,"life","Free night"]]},
 {t:"Off",b:[[8,9,"life","Sleep in, breakfast"],[9,12,"task","Weekly cleaning"],[12,13,"life","Lunch"],[13,19.5,"life","Free afternoon"],[19.5,20,"life","Pre-gym snack"],[20,22,"gym","Gym"],[22,23,"life","Dinner"],[23,25,"life","Free night"]]},
 {t:"Off",b:[[8,9,"life","Breakfast"],[9,10,"task","Plan the week"],[10,12,"life","Free"],[12,13,"life","Lunch"],[13,14.5,"task","Laundry"],[14.5,19,"life","Free"],[19,20,"life","Dinner"],[20,21.5,"task","Meal prep","Mon–Wed meals"],[21.5,22.25,"task","Kitchen cleanup"],[22.25,23,"rest","Wind down"],[23,25,"rest","Sleep by 11","Up 5:45"]]}
];
const GYM={0:"Legs",1:"tue",3:"thu",4:"Lower",5:"Upper"};

// Every-week items; `at` is the schedule block they belong to.
const WEEKLY=[
 {id:"wed-groceries",dow:2,at:17,text:"Groceries for the meal prep",mins:45},
 {id:"wed-prep",dow:2,at:19.5,text:"Meal prep for Thursday to Saturday",mins:90},
 {id:"wed-kitchen",dow:2,at:21,text:"Kitchen reset: stovetop, counters, sink, old leftovers; quick wipe of your bathroom",mins:30},
 {id:"thu-garbage",dow:3,at:18.5,text:"Garbage, recycling and green bin to the curb",mins:10},
 {id:"thu-friday",dow:3,at:18.5,text:"Lay out clothes and pack Friday's lunch",mins:15},
 {id:"sat-vacuum",dow:5,at:9,text:"Vacuum every floor and the stairs",mins:40},
 {id:"sat-mop",dow:5,at:9,text:"Mop kitchen, entry and bathrooms",mins:20},
 {id:"sat-baths",dow:5,at:9,text:"Toilets, sinks and mirrors in your bathrooms",mins:20},
 {id:"sat-guest",dow:5,at:9,text:"Guest bathroom: flush the toilet, run the taps",mins:2},
 {id:"sat-lawn",dow:5,at:9,text:"Mow and trim the lawn, sweep the walk",mins:30,months:[4,5,6,7,8,9,10]},
 {id:"sun-plan",dow:6,at:9,text:"Plan the week: calendar and to-dos",mins:30},
 {id:"sun-laundry",dow:6,at:13,text:"Laundry and towels: wash, dry, fold, put away",mins:90},
 {id:"sun-prep",dow:6,at:20,text:"Meal prep for Monday to Wednesday",mins:90},
 {id:"sun-kitchen",dow:6,at:21.5,text:"Kitchen cleanup",mins:30}
];

// The four-week rotation: [day, task, minutes, months it appears in (omit for every month)]
const ROT=[
 {n:1,title:"Kitchen",items:[
  ["Sat","Empty and wipe the fridge, toss expired food",30],
  ["Sat","Clean oven and microwave inside",30],
  ["Sat","Wipe cabinet fronts, handles and backsplash",20],
  ["Sat","Clean dishwasher filter, run it empty with cleaner",15],
  ["Sun","Change your bed sheets",10],
  ["Sat","Replace the fridge water filter, if it has one",5,[1,7]],
  ["Sat","Vacuum the fridge coils behind the bottom grille",20,[7]],
  ["Sat","Walk around outside: roof shingles, siding, foundation cracks, downspouts draining away from the house",30,[4]],
  ["Sat","Turn the outdoor tap back on; check the hose and look inside for leaks",10,[5]],
  ["Sat","Deep-clean the garage or storage area",60,[6]]]},
 {n:2,title:"Bathrooms",items:[
  ["Sat","Scrub tubs, showers and grout in the bathrooms you use",30],
  ["Sat","Guest bathroom: dust, wipe surfaces, check for leaks or a running toilet",10],
  ["Sat","Descale showerheads and taps",15],
  ["Sat","Wash bath mats and shower curtain",10],
  ["Sat","Wipe exhaust fan covers, cabinets and baseboards",20],
  ["Sat","Clear hair from shower and sink drains",10],
  ["Wed","Restock toilet paper, soap and cleaning supplies",10],
  ["Sat","Toilet leak test: food colouring in each tank, check the bowl after 15 min",15,[4]],
  ["Sat","Clean gutters and downspouts",45,[5,11]],
  ["Sat","Reseal grout; recaulk tubs and showers where it's cracked",45,[7]]]},
 {n:3,title:"Bedrooms and living areas",items:[
  ["Sat","Vacuum under beds, couches and cushions",30],
  ["Sat","Dust baseboards, blinds, shelves and ceiling fans",30],
  ["Sat","Air out the two guest bedrooms: open windows, dust surfaces, vacuum",25],
  ["Sat","Declutter one room or closet",20],
  ["Sun","Change your bed sheets",10],
  ["Sat","Clean the vacuum's filter and brush roll",15,[2,5,8,11]],
  ["Sat","Rotate the mattress",10,[4,10]],
  ["Sat","Wash pillows and the duvet",15,[4,10]],
  ["Sat","Wash the guest beds' sheets if no one has used them; they still collect dust",10,[4,10]],
  ["Sat","Wash windows inside and out; put the screens back in",60,[5]],
  ["Sat","Clean window and patio door tracks",20,[6]]]},
 {n:4,title:"Maintenance and systems",items:[
  ["Sat","Check the furnace filter; replace every 1–3 months",10],
  ["Sat","Test smoke and carbon monoxide alarms",10],
  ["Sat","Test GFCI outlets: press Test, then Reset",5],
  ["Sat","Check the fire extinguisher gauge is in the green",2],
  ["Sat","Clean range hood filter and dryer lint trap housing",20],
  ["Sat","Look under every sink for leaks, including the guest bathroom",15],
  ["Sat","Clean washer gasket and run a cleaning cycle",15],
  ["Wed","Wipe light switches, door handles and remotes",15],
  ["Sat","Clean the HRV filter, if you have one",15,[1,4,7,10]],
  ["Sat","Check for ice at doors and vents; watch window sills for condensation",10,[12,1,2,3]],
  ["Sat","Turn the main water shut-off fully off and on so it doesn't seize",10,[4]],
  ["Sat","Book an air conditioner tune-up",5,[4]],
  ["Sat","Clear leaves and debris around the outdoor AC unit",10,[5]],
  ["Sat","Switch ceiling fans to counter-clockwise",5,[5]],
  ["Sat","Clean the dryer vent duct all the way to the outside",30,[6]],
  ["Sat","Check exterior caulking around windows and doors",20,[8]],
  ["Sat","Flush the water heater and test its relief valve",45,[9]],
  ["Sat","Book a furnace inspection; run the heat once before the first cold night",10,[9]],
  ["Sat","Replace the furnace humidifier pad, if you have one",15,[10]],
  ["Sat","Shut off and drain the outdoor tap; store the hose",15,[10]],
  ["Sat","Stock ice melt and check the shovel",10,[10]],
  ["Sat","Check door and window weatherstripping for drafts",20,[11]],
  ["Sat","Switch ceiling fans to clockwise",5,[11]],
  ["Sat","Replace smoke and CO alarm batteries",15,[11]],
  ["Sat","Check the emergency kit: water, food, batteries, medication",15,[11]]]}
];
const ONCE=[
 "Start a 3-month radon test on the lowest floor you live on (fall or winter)",
 "Find the main water shut-off and label it",
 "Check the date on the back of every alarm: replace smoke alarms over 10 years old and CO alarms over 7–10",
 "Get a kitchen fire extinguisher if you don't have one",
 "Put together a 72-hour emergency kit",
 "Find where the furnace, HRV and dryer vent outside, so you can keep them clear of snow",
 "Look up your city's sidewalk snow-clearing deadline"
];
const AT={Wed:21,Sat:9,Sun:13};

// ---------- dates ----------
const pad=n=>String(n).padStart(2,"0");
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x};
const dowOf=d=>(d.getDay()+6)%7;
const monday=d=>addDays(d,-dowOf(d));
const ymOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}`;
const isoWeekNo=d=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const k=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-k);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)};
const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48);
const short=d=>`${MONTHS[d.getMonth()].slice(0,3)} ${d.getDate()}`;
const fmtT=h=>{const hh=Math.floor(h)%24,mm=Math.round((h-Math.floor(h))*60);return `${hh%12||12}${mm?":"+pad(mm):""} ${hh<12?"AM":"PM"}`};
const inMonth=(months,m)=>!months||!months.length||months.includes(m);
// Until 5 AM it is still the previous day (you're up late, not starting a new day).
const dayStart=t=>new Date(t.getTime()-5*3600e3);
const logicalToday=()=>dayStart(new Date());

// ---------- the plan ----------
// The constants above are the built-in plan. Once you edit anything in the app, the whole plan
// is saved to users/<uid>/meta/config and used instead. Every chore keeps a fixed id, so
// rewording it keeps its ticks and history.
function defaultConfig(){
  const DAYN={Wed:2,Sat:5,Sun:6};
  const gym={0:"Legs",1:"Push/Pull",3:"Pull/Push",4:"Lower",5:"Upper"};
  return {v:1,
    days:SCHEDULE.map((d,i)=>({t:d.t,gym:gym[i]||"",b:d.b.map(([s,e,k,l,sub])=>({s,e,k,l,sub:sub||""}))})),
    daily:{text:"Dishes, counters and a 10-minute tidy",mins:15},
    weekly:WEEKLY.map(w=>({id:w.id,dow:w.dow,at:w.at,text:w.text,mins:w.mins,months:w.months||[]})),
    rot:ROT.map(w=>({n:w.n,title:w.title,items:w.items.map(it=>({id:slug(it[1]),dow:DAYN[it[0]],at:AT[it[0]],text:it[1],mins:it[2],months:it[3]||[]}))})),
    once:ONCE.map(t=>({id:slug(t),text:t}))};
}
const DEFAULT=defaultConfig();
const C=()=>state.config||DEFAULT;
const newKey=t=>(slug(t).slice(0,32)||"item")+"-"+Math.random().toString(36).slice(2,6);

// A gym name, or two names with a slash that swap every week (the first on even ISO weeks).
function gymName(dw,date){
  const v=(C().days[dw].gym||"").trim();if(!v)return null;
  const p=v.split("/").map(s=>s.trim()).filter(Boolean);if(p.length<2)return p[0]||null;
  return isoWeekNo(date)%2===0?p[0]:p[1];
}
const gymAt=dw=>{const b=C().days[dw].b.find(x=>x.k==="gym");return b?b.s:null};
const blockOf=(dw,at)=>at==null?null:C().days[dw].b.find(b=>at>=b.s&&at<b.e)||null;

// ---------- state ----------
const state={weeks:{},months:{},meta:{},todos:{},config:null};
const docOf=(store,doc)=>state[store][doc]||{};
const checkedAt=(store,doc,key)=>(docOf(store,doc).checks||{})[key];
const moveOf=it=>(docOf(it.store,it.doc).moves||{})[it.key];
const skipOf=it=>(docOf(it.store,it.doc).skips||{})[it.key];
const tickDay=c=>iso(dayStart(new Date(c)));

// Every-other-week chores run on ISO weeks whose parity matches.
const onWeek=(w,d)=>!(w.every>1)||isoWeekNo(d)%2===(w.parity||0);
// A week marked off (a holiday): nothing in it counts as done or missed.
const offWeek=d=>!!docOf("weeks",iso(monday(d))).off;
const liteOn=ds=>!!(docOf("weeks",iso(monday(parse(ds)))).lite||{})[ds];
// What the plan puts on one date, before moves and skips. Catch-up Saturdays (29th–31st) list
// the month's unfinished rotation items.
function baseItems(date){
  const c=C(),out=[],dw=dowOf(date),wk=iso(monday(date)),m=date.getMonth()+1,dn=date.getDate(),ds=iso(date),mon=ymOf(date);
  if(c.daily&&c.daily.text)out.push({key:`daily:${ds}`,group:"daily",store:"weeks",doc:wk,text:c.daily.text,kind:"chore",at:null,mins:c.daily.mins});
  const g=gymName(dw,date);
  if(g)out.push({key:`gym:${dw}`,group:`gym:${dw}`,store:"weeks",doc:wk,text:`Gym: ${g}`,kind:"gym",at:gymAt(dw)});
  c.weekly.forEach(w=>{if(w.dow===dw&&inMonth(w.months,m)&&onWeek(w,date))out.push({key:w.id,group:w.id,store:"weeks",doc:wk,text:w.text,kind:"chore",at:w.at,mins:w.mins})});
  const n=Math.ceil(dn/7);
  if(n<=4){
    const W=c.rot[n-1];
    if(W)W.items.forEach(it=>{if(it.dow===dw&&inMonth(it.months,m))out.push({key:`w${W.n}:${it.id}`,store:"months",doc:mon,text:it.text,kind:"rot",at:it.at,mins:it.mins,seasonal:!!(it.months&&it.months.length),focus:W.title})});
  }else if(dw===5){
    c.rot.forEach(W=>W.items.forEach(it=>{
      if(!inMonth(it.months,m))return;
      const key=`w${W.n}:${it.id}`,ck=checkedAt("months",mon,key);
      if(skipOf({store:"months",doc:mon,key}))return;
      if(!ck||tickDay(ck)===ds)out.push({key,store:"months",doc:mon,text:it.text,kind:"rot",at:blockOf(5,9)?9:null,mins:it.mins,extra:true,focus:"Catch-up"});
    }));
  }
  return out;
}
// One date's own items, marked as skipped or moved away. Counts and history use this, so a
// moved item counts once, on its own day.
function ownItems(date){
  const ds=iso(date),lite=liteOn(ds),off=offWeek(date);
  // On a minimum day only the gym and the daily item stay; the rest is set aside, like a skip.
  const aside=it=>lite&&it.kind!=="gym"&&it.group!=="daily";
  return baseItems(date).map(it=>{
    const o={...it,od:ds};
    if(off){o.skipped=true;o.off=true;return o}
    if(it.extra){if(aside(it)){o.skipped=true;o.lite=true}return o}
    const mv=moveOf(it);
    if(skipOf(it))o.skipped=true;else if(mv&&mv!==ds)o.movedTo=mv;else if(aside(it)){o.skipped=true;o.lite=true}
    return o;
  });
}
// Everything to show on a date: its own items plus anything moved onto it from elsewhere in the week.
function itemsFor(date){
  const ds=iso(date),out=ownItems(date),W=monday(date),dw=dowOf(date);
  if(offWeek(date))return out;
  for(let i=0;i<7;i++){
    const d=addDays(W,i),dd=iso(d);if(dd===ds)continue;
    baseItems(d).forEach(it=>{
      if(it.extra||skipOf(it)||moveOf(it)!==ds)return;
      out.push({...it,od:dd,movedFrom:dd,at:it.kind==="gym"?gymAt(dw):null});
    });
  }
  return out;
}
const active=i=>!i.skipped&&!i.movedTo;
const isDone=i=>!!checkedAt(i.store,i.doc,i.key);

function weekStats(W){
  let total=0,done=0,gym=0,gymT=0;
  for(let i=0;i<7;i++)ownItems(addDays(W,i)).forEach(it=>{
    if(it.extra||it.skipped)return;total++;const c=isDone(it);if(c)done++;
    if(it.kind==="gym"){gymT++;if(c)gym++}
  });
  const wk=iso(W),tds=Object.values(state.todos).filter(t=>t.week===wk),tdDone=tds.filter(t=>t.doneAt).length;
  return {total:total+tds.length,done:done+tdDone,gym,gymT};
}
function startWeek(){
  let min=null;const see=s=>{if(s&&(!min||s<min))min=s};
  ["weeks","months"].forEach(st=>Object.values(state[st]).forEach(d=>Object.values((d&&d.checks)||{}).forEach(see)));
  Object.values(state.meta).forEach(d=>Object.values((d&&d.checks)||{}).forEach(see));
  Object.values(state.todos).forEach(t=>see(t.createdAt));
  return monday(min?new Date(min):new Date());
}
function groups(){
  const c=C();
  return [...(c.daily&&c.daily.text?[{g:"daily",name:c.daily.text,daily:true}]:[]),
    ...c.days.map((d,dw)=>d.gym?{g:`gym:${dw}`,name:`Gym on ${DOWL[dw]}`}:null).filter(Boolean),
    ...c.weekly.map(w=>({g:w.id,name:w.text}))];
}
function occurrences(W,g){const r=[];for(let i=0;i<7;i++){const d=addDays(W,i);ownItems(d).forEach(it=>{if(it.group===g)r.push([d,it])})}return r}
// Skipped weeks neither add to a streak nor break it.
function streak(gr,today){
  const S=startWeek(),ts=iso(today);let n=0;
  if(gr.daily){
    let d=today;
    while(d>=S){
      const it={store:"weeks",doc:iso(monday(d)),key:`daily:${iso(d)}`};
      if(!skipOf(it)&&!offWeek(d)){if(checkedAt(it.store,it.doc,it.key))n++;else if(iso(d)!==ts)break}
      d=addDays(d,-1);
    }
    return {n,unit:n===1?"day":"days"};
  }
  let W=monday(today);
  while(W>=S){
    const occ=occurrences(W,gr.g);
    if(occ.length){const[d,it]=occ[0];if(!it.skipped){if(isDone(it))n++;else if(iso(d)<ts)break}}
    W=addDays(W,-7);
  }
  return {n,unit:n===1?"week":"weeks"};
}
// Over the last 8 finished weeks: how often each repeating item was done, skipped or missed.
// Skips count here (not in streaks): skipping something a lot means the plan doesn't fit.
function slipping(today,weeks=4){
  const S=startWeek(),cur=monday(today),res=[];
  groups().forEach(gr=>{
    let s=0,d=0,sk=0;
    for(let k=1;k<=weeks;k++){const W=addDays(cur,-7*k);if(W<S)break;occurrences(W,gr.g).forEach(([,it])=>{if(it.off)return;s++;if(it.skipped)sk++;else if(isDone(it))d++})}
    if(s>=2&&d/s<.5)res.push({...gr,done:d,skipped:sk,missed:s-d-sk,of:s});
  });
  return res.sort((a,b)=>a.done/a.of-b.done/b.of||b.of-a.of).slice(0,6);
}

// ---------- storage ----------
// With Firebase configured, data lives in Firestore under users/<your uid>/ and syncs between devices.
// Without it (placeholders still in firebase-config.js), everything stays in this browser.
const FB="https://www.gstatic.com/firebasejs/10.14.1/";
const LKEY="scheduler-v1";
let fb=null,uid=null,mode="connecting",unsubs=[];
function saveLocal(){try{localStorage.setItem(LKEY,JSON.stringify(state))}catch(e){}}
function loadLocal(){try{const s=JSON.parse(localStorage.getItem(LKEY)||"{}");["weeks","months","meta","todos","config"].forEach(k=>{if(s&&s[k])state[k]=s[k]})}catch(e){}}
function persist(path,data){
  if(mode==="local"){saveLocal();return}
  if(!fb||!uid)return;
  const ref=fb.F.doc(fb.db,`users/${uid}/${path}`);
  (data===null?fb.F.deleteDoc(ref):fb.F.setDoc(ref,data)).catch(e=>{mode="error";setStatus(e&&e.code)});
}
let errCode=null;
function setStatus(code){
  if(code!==undefined)errCode=code;
  const el=document.getElementById("status");
  const offline=typeof navigator!=="undefined"&&navigator.onLine===false;
  const txt={connecting:"Connecting",signedout:"Signed out",sync:offline?"Offline, will sync":"Synced",local:"Saved on this device only",error:errCode==="permission-denied"?"No access: check the database rules":errCode==="load"?"Can't reach Firebase: check your connection and reload":"Not saving, retrying"}[mode];
  el.className="status "+(mode==="sync"&&!offline?"ok":mode==="connecting"||mode==="signedout"?"":"warn");
  el.lastElementChild.textContent=txt;
  document.getElementById("signout").hidden=!(fb&&uid);
}
function newId(){return fb&&uid?fb.F.doc(fb.F.collection(fb.db,`users/${uid}/todos`)).id:"t"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function subscribe(){
  const F=fb.F,base=`users/${uid}`;
  const err=e=>{mode="error";setStatus(e&&e.code)};
  const coll=store=>F.onSnapshot(F.collection(fb.db,`${base}/${store}`),snap=>{
    const o={};snap.docs.forEach(d=>{o[d.id]=d.data()});state[store]=o;if(mode==="error")mode="sync";setStatus();render();
  },err);
  unsubs=[coll("weeks"),coll("months"),coll("todos"),
    F.onSnapshot(F.doc(fb.db,`${base}/meta/once`),s=>{state.meta=s.exists()?{once:s.data()}:{};render()},err),
    F.onSnapshot(F.doc(fb.db,`${base}/meta/config`),s=>{state.config=s.exists()?s.data():null;render()},err)];
}
async function signIn(){
  const{A,auth}=fb,provider=new A.GoogleAuthProvider();
  try{await A.signInWithPopup(auth,provider)}
  catch(e){
    if(e&&(e.code==="auth/popup-blocked"||e.code==="auth/operation-not-supported-in-this-environment"))await A.signInWithRedirect(auth,provider);
    else if(e&&e.code!=="auth/popup-closed-by-user"&&e.code!=="auth/cancelled-popup-request"){const m=document.getElementById("gate-msg");if(m)m.textContent=`Sign-in failed (${e.code||"unknown error"}). Check that this site's address is in Firebase's authorized domains.`}
  }
}
async function init(){
  if(!firebaseConfig||!firebaseConfig.apiKey||firebaseConfig.apiKey.startsWith("YOUR_")){mode="local";loadLocal();setStatus();render();return}
  try{
    const[{initializeApp},A,F]=await Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]);
    const app=initializeApp(firebaseConfig);
    let db;
    try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
    const auth=A.getAuth(app);
    fb={A,F,db,auth};
    A.onAuthStateChanged(auth,user=>{
      unsubs.forEach(u=>u());unsubs=[];
      state.weeks={};state.months={};state.meta={};state.todos={};state.config=null;
      if(!user){uid=null;mode="signedout";setStatus();render();return}
      uid=user.uid;mode="sync";setStatus();render();subscribe();
    });
  }catch(e){
    // Configured, but Firebase didn't load (offline on first visit, or a blocker). Don't fall
    // back to saving on this device only, or the devices would drift apart.
    mode="error";setStatus("load");render();
  }
}
window.addEventListener("online",()=>setStatus());
window.addEventListener("offline",()=>setStatus());

// ---------- actions ----------
// Firestore replaces the whole document on write, so every change starts from the full document.
function patchDoc(store,doc,fn){
  const data=fn(JSON.parse(JSON.stringify(docOf(store,doc))));
  state[store]={...state[store],[doc]:data};persist(`${store}/${doc}`,data);render();
}
function toggle(store,doc,key,on){patchDoc(store,doc,d=>{d.checks=d.checks||{};if(on)d.checks[key]=new Date().toISOString();else delete d.checks[key];return d})}
// Sets where an item happens this time: mv is a date (or null for its usual day), sk skips it.
function setPlace(it,mv,sk){
  patchDoc(it.store,it.doc,d=>{
    d.moves=d.moves||{};d.skips=d.skips||{};
    if(mv&&mv!==it.od)d.moves[it.key]=mv;else delete d.moves[it.key];
    if(sk)d.skips[it.key]=sk;else delete d.skips[it.key];
    return d;
  });
}
function setOff(wk,on){patchDoc("weeks",wk,d=>{if(on)d.off=new Date().toISOString();else delete d.off;return d})}
function setLite(ds,on){patchDoc("weeks",iso(monday(parse(ds))),d=>{d.lite=d.lite||{};if(on)d.lite[ds]=new Date().toISOString();else delete d.lite[ds];return d})}
// Runs a change to one document and offers Undo, which puts the whole document back.
function withUndo(store,doc,fn,msg){
  const prev=JSON.parse(JSON.stringify(docOf(store,doc)));fn();
  toast(msg,()=>{state[store]={...state[store],[doc]:prev};persist(`${store}/${doc}`,prev);render()});
}
function addTodo(title,when){
  const i=when.indexOf(":"),t=when.slice(0,i),v=when.slice(i+1);
  const date=t==="d"?v:null,week=t==="d"?iso(monday(parse(v))):v;
  const data={title,date,week,createdAt:new Date().toISOString(),doneAt:null};
  const id=newId();
  state.todos={...state.todos,[id]:data};persist("todos/"+id,data);render();
}
function toggleTodo(id,on){const t=state.todos[id];if(!t)return;const data={...t,doneAt:on?new Date().toISOString():null};state.todos={...state.todos,[id]:data};persist("todos/"+id,data);render()}
function delTodo(id){const o={...state.todos};delete o[id];state.todos=o;persist("todos/"+id,null);render()}
function saveConfig(next,msg){
  const prev=state.config;
  state.config=next?JSON.parse(JSON.stringify(next)):null;
  persist("meta/config",state.config);render();
  if(msg)toast(msg,()=>{state.config=prev;persist("meta/config",prev||null);render()});
}

// ---------- rendering ----------
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cid=(...p)=>"c-"+p.join("-").replace(/[^a-zA-Z0-9_-]/g,"_");
const SVG=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON={prev:SVG('<path d="M15 5l-7 7 7 7"/>'),next:SVG('<path d="M9 5l7 7-7 7"/>'),x:SVG('<path d="M6 6l12 12M18 6L6 18"/>'),plus:SVG('<path d="M12 5v14M5 12h14"/>'),
  move:SVG('<path d="M4 18v-5a5 5 0 0 1 5-5h11"/><path d="M16 4l4 4-4 4"/>'),
  skip:SVG('<circle cx="12" cy="12" r="8"/><path d="M7 17 17 7"/>'),
  check:SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  chev:SVG('<path d="M9 6l6 6-6 6"/>')};
// A day name for a date: the weekday if it's in the same week as `od`, otherwise the date.
const dname=(ds,od,long)=>iso(monday(parse(ds)))===iso(monday(parse(od)))?(long?DOWL:DOW)[dowOf(parse(ds))]:short(parse(ds));

// `p` prefixes the checkbox id when the same item could appear twice on screen.
function itemRow(it,o={}){
  const c=checkedAt(it.store,it.doc,it.key);
  const late=c&&it.od&&!it.movedFrom&&tickDay(c)>it.od;
  const tags=(it.mins?`<span class="min">${it.mins} min</span>`:"")+(it.seasonal?`<span class="tag season">Seasonal</span>`:"")+(it.extra?`<span class="tag">Catch-up</span>`:"")
    +(it.movedFrom?`<span class="tag mv">From ${dname(it.movedFrom,it.od)}</span>`:"")+(late?`<span class="tag made">Made up ${dname(tickDay(c),it.od)}</span>`:"")+(o.skipped?`<span class="tag">Skipped</span>`:"");
  return `<label class="item${c?" done":""}"><input type="checkbox" class="cb" id="${(o.p||"")+cid(it.store,it.doc,it.key)}" data-s="${it.store}" data-d="${it.doc}" data-k="${esc(it.key)}"${c?" checked":""}><span class="txt">${o.dot?`<i class="kd ${it.kind}"></i>`:""}${esc(o.text||it.text)}${tags?`<span class="meta">${tags}</span>`:""}</span></label>`;
}
// A scheduled item with its Move button. Moved-away and skipped items stay on their own day,
// greyed, so you can see what happened to them.
function schedRow(it,o={}){
  const btn=it.extra?"":`<button type="button" class="x mv" data-mv="${esc([it.store,it.doc,it.key,it.od].join("|"))}" aria-label="Move or skip: ${esc(it.text)}">${ICON.move}</button>`;
  if(it.skipped||it.movedTo){
    const c=checkedAt(it.store,it.doc,it.key);
    const made=!it.skipped&&c;
    const st=it.off?"Week off":it.lite?"Set aside: minimum day":it.skipped?"Skipped this time":made?`${tickDay(c)>it.od?"Made up":"Done"} ${dname(tickDay(c),it.od,true)}`:`Moved to ${dname(it.movedTo,it.od,true)}`;
    return `<div class="todo-row"><div class="item off${made?" made":""}"><span class="st">${it.skipped?ICON.skip:made?ICON.check:ICON.move}</span><span class="txt">${o.dot?`<i class="kd ${it.kind}"></i>`:""}${esc(it.text)}<span class="sub">${st}</span></span></div>${btn}</div>`;
  }
  return `<div class="todo-row">${itemRow(it,o)}${btn}</div>`;
}
function todoRow(id,t,today,dot){
  const sub=[];
  if(t.week<iso(monday(today))&&!t.doneAt)sub.push(`Carried over from the week of ${short(parse(t.week))}`);
  else if(t.date&&t.date!==iso(today))sub.push(DOWL[dowOf(parse(t.date))]);
  return `<div class="todo-row"><label class="item${t.doneAt?" done":""}"><input type="checkbox" class="cb" id="${cid("todo",id)}" data-todo="${esc(id)}"${t.doneAt?" checked":""}><span class="txt">${dot?`<i class="kd todo"></i>`:""}${esc(t.title)}${sub.length?`<span class="sub">${sub.join(" · ")}</span>`:""}</span></label><button type="button" class="x" data-del="${esc(id)}" aria-label="Delete ${esc(t.title)}">${ICON.x}</button></div>`;
}
const meter=(d,t)=>`<div class="meter" role="img" aria-label="${d} of ${t} done"><i style="width:${t?Math.round(d/t*100):0}%"></i></div>`;
function ring(d,t,size=64){
  const r=(size-8)/2,c=+(2*Math.PI*r).toFixed(2),off=+(c*(1-(t?d/t:0))).toFixed(2),m=size/2;
  return `<div class="ring-wrap"><svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${d} of ${t} done"><circle class="ring-bg" cx="${m}" cy="${m}" r="${r}"/><circle class="ring-fg" cx="${m}" cy="${m}" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${m} ${m})"/></svg><b>${t?Math.round(d/t*100):0}%</b></div>`;
}
const todosList=(arr,today,empty)=>arr.length?`<div class="list">${arr.map(([id,t])=>todoRow(id,t,today)).join("")}</div>`:`<p class="empty">${empty}</p>`;
const byCreated=(a,b)=>(a[1].createdAt||"").localeCompare(b[1].createdAt||"");
function dur(h){const m=Math.max(1,Math.round(h*60));if(m<60)return `${m} min`;const hh=Math.floor(m/60),mm=m%60;return mm?`${hh} h ${mm} min`:`${hh} h`}
function dayTitle(dw,date){return `${C().days[dw].t} · ${gymName(dw,date)||"Rest day"}`}

function blockItems(b,now,p){
  const reg=b.its.filter(i=>i.kind!=="rot"),rot=b.its.filter(i=>i.kind==="rot");
  let h="";
  if(reg.length)h+=`<div class="list">${reg.map(i=>schedRow(i,{p,text:b.k==="gym"&&i.kind==="gym"&&!i.movedFrom?"Mark today's session done":undefined})).join("")}</div>`;
  if(rot.length)h+=`<span class="grp-h">${rot[0].extra?"Catch-up: this month's unfinished rotation":`Week ${Math.ceil(now.getDate()/7)} focus: ${esc(rot[0].focus)}`}</span><div class="list">${rot.map(i=>schedRow(i,{p})).join("")}</div>`;
  return h;
}

// Unfinished items from the last two days, so a missed day gets dealt with instead of forgotten.
const CU_KEY="scheduler-catchup-dismissed";
function missedRecent(today){
  const S=startWeek(),out=[];
  for(let k=2;k>=1;k--){
    const d=addDays(today,-k);if(d<S)continue;
    itemsFor(d).forEach(i=>{if(!i.extra&&active(i)&&!isDone(i))out.push([d,i])});
  }
  return out;
}
function catchUp(now){
  const ts=iso(now);
  let dis=null;try{dis=localStorage.getItem(CU_KEY)}catch(e){}
  if(dis===ts)return "";
  const list=missedRecent(now);if(!list.length)return "";
  const rows=list.map(([d,i])=>{
    const ref=esc([i.store,i.doc,i.key,i.od].join("|"));
    const can=i.group!=="daily"&&iso(monday(d))===iso(monday(now))&&(i.store!=="months"||i.doc===ymOf(now));
    return `<div class="rv-row"><span class="txt"><i class="kd ${i.kind}"></i>${esc(i.text)}<span class="sub">${DOWL[dowOf(d)]}${i.movedFrom?`, moved from ${DOWL[dowOf(parse(i.movedFrom))]}`:""}</span></span>
      <span class="cu-acts"><button type="button" class="ghost small" data-cu="done" data-ref="${ref}" data-on="${iso(d)}">Did it</button>${can?`<button type="button" class="ghost small" data-cu="today" data-ref="${ref}">Do today</button>`:""}<button type="button" class="ghost small" data-cu="skip" data-ref="${ref}">Skip</button></span></div>`;
  }).join("");
  return `<section class="card catchup" aria-label="Catch up"><header><div><p class="eyebrow">Catch up</p><h2>${list.length} thing${list.length===1?"":"s"} from the last two days didn't get ticked</h2></div><button type="button" class="ghost small" data-cu="dismiss">Not now</button></header><div class="rv-list">${rows}</div></section>`;
}
function catchAction(b){
  const a=b.dataset.cu;
  if(a==="dismiss"){try{localStorage.setItem(CU_KEY,iso(logicalToday()))}catch(e){}render();return}
  const[store,doc,key,od]=b.dataset.ref.split("|"),it={store,doc,key,od};
  // "Did it" records the tick on the day it was due, so it isn't shown as made up.
  if(a==="done"){const t=new Date(parse(b.dataset.on).getTime()+20*3600e3).toISOString();withUndo(store,doc,()=>patchDoc(store,doc,d=>{d.checks=d.checks||{};d.checks[key]=t;return d}),"Marked done")}
  else if(a==="today")withUndo(store,doc,()=>setPlace(it,iso(logicalToday()),null),"Moved to today");
  else if(a==="skip")withUndo(store,doc,()=>setPlace(it,null,new Date().toISOString()),"Skipped");
}
function renderToday(){
  const clock=new Date(),late=clock.getHours()<5,now=late?addDays(clock,-1):clock;
  const ds=iso(now),dw=dowOf(now),wk=iso(monday(now)),lite=liteOn(ds),off=offWeek(now),every=itemsFor(now),items=every.filter(i=>!i.lite&&!i.off),aside=every.length-items.length;
  const hr=clock.getHours()+clock.getMinutes()/60+(late?24:0);
  const used=new Set();
  const blocks=C().days[dw].b.map(({s,e,k,l,sub})=>{
    const its=items.filter(i=>!used.has(i)&&i.at!=null&&i.at>=s&&i.at<e);its.forEach(i=>used.add(i));
    const g=k==="gym"?gymName(dw,now):null;
    return {s,e,k,label:g?`Gym: ${g}`:l,sub,its};
  });
  const open=b=>b.its.some(i=>active(i)&&!isDone(i));
  const cur=blocks.find(b=>hr>=b.s&&hr<b.e);
  const focus=(cur&&cur.its.length&&open(cur)?cur:null)||blocks.find(b=>b.s>=hr&&b.its.length&&open(b))||null;
  const act=items.filter(active);

  let focusCard;
  if(focus){
    const isNow=focus===cur;
    focusCard=`<section class="focus${isNow?"":" next"}" aria-label="${isNow?"Now":"Up next"}">
      <p class="eyebrow">${isNow?`<i class="pulse"></i>Now · ends in ${dur(focus.e-hr)}`:`Up next · in ${dur(focus.s-hr)}`}</p>
      <div><h2>${esc(focus.label)}</h2><p class="when">${fmtT(focus.s)} – ${fmtT(focus.e)}${focus.sub?` · ${esc(focus.sub)}`:""}</p></div>
      ${blockItems(focus,now,"f-")}
    </section>`;
  }else{
    focusCard=`<section class="focus calm" aria-label="Now"><p class="eyebrow">${cur?`Now · ${esc(cur.label)}`:"Later today"}</p><h2>${act.every(isDone)?"Everything on today's list is done.":"Nothing to tick off in the next blocks."}</h2><p class="note">${cur&&cur.e?`Until ${fmtT(cur.e)}.`:""} To-dos and anytime tasks are below.</p></section>`;
  }

  const tl=blocks.map(b=>{
    const isNow=b===cur,past=hr>=b.e&&!isNow,inFocus=b===focus;
    const cls=["tl-row","k-"+b.k,isNow?"now":"",past?"past":"",b.its.length&&!inFocus?"has":"",inFocus?"in-focus":""].filter(Boolean).join(" ");
    return `<div class="${cls}"><time>${fmtT(b.s)}</time><span class="tl-dot"></span><div class="tl-body"><div class="lbl">${esc(b.label)}${b.sub?`<em>${esc(b.sub)}</em>`:""}</div>${b.its.length&&!inFocus?blockItems(b,now,""):""}</div></div>`;
  }).join("");

  const any=items.filter(i=>!used.has(i));
  const T=Object.entries(state.todos);
  const tToday=T.filter(([,t])=>t.date===ds).sort(byCreated);
  const tWeek=T.filter(([,t])=>t.week===wk&&!t.date).sort(byCreated);
  const tCarry=T.filter(([,t])=>t.week<wk&&(!t.doneAt||iso(new Date(t.doneAt))===ds)).sort(byCreated);
  const all=[...act.map(isDone),...tToday.map(([,t])=>!!t.doneAt)];
  const done=all.filter(Boolean).length;
  const dailyName=((C().daily&&C().daily.text)||"the daily item").replace(/^./,ch=>ch.toLowerCase());
  return `<header class="vh"><div><p class="eyebrow">${dayTitle(dw,now)}${lite?" · Minimum day":""}</p><h1>${DOWL[dw]}, ${MONTHS[now.getMonth()]} ${now.getDate()}</h1></div>
    <div class="vh-actions"><button type="button" class="ghost small toggle" data-lite="${ds}" aria-pressed="${lite}">Minimum day</button></div></header>
  ${catchUp(now)}
  ${off?`<section class="card lite-note"><p><strong>Week off.</strong> Nothing this week counts as missed, and streaks pause.</p><div><button type="button" class="ghost small" data-off="${wk}" aria-pressed="true">Count this week again</button></div></section>`:""}
  ${lite&&!off?`<section class="card lite-note"><p><strong>Minimum day.</strong> Just the gym and ${esc(dailyName)}. ${aside?`${aside} other item${aside===1?" is":"s are"} set aside and won't count as missed.`:"Nothing else is planned today anyway."}</p></section>`:""}
  <div class="today">
    ${focusCard}
    <div class="side">
      <section class="card"><div class="summary">${ring(done,all.length)}<p><strong>${done} of ${all.length} done</strong>${all.length-done?`${all.length-done} left today`:"All clear for today"}</p></div>
        ${any.length?`<span class="grp-h">Anytime today</span><div class="list">${any.map(i=>schedRow(i)).join("")}</div>`:""}</section>
      ${dw>=5||dw===0?`<section class="card plan-cta"><div><h2>Plan the week ahead</h2><p class="note">Five minutes: how last week went, what carried over, and which days need to be lighter.</p></div><button type="button" class="primary" data-view="plan">Start planning</button></section>`:""}
      <section class="card"><header><h2>To-dos</h2><button type="button" class="ghost small" data-open-add>${ICON.plus.replace("<svg",'<svg width="16" height="16" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round"')} Add</button></header>
        <span class="grp-h">Today</span>${todosList(tToday,now,"Nothing set for today.")}
        <span class="grp-h">This week, any day</span>${todosList(tWeek,now,"Nothing else this week.")}
        ${tCarry.length?`<span class="grp-h">Carried over</span>${todosList(tCarry,now,"")}`:""}
      </section>
    </div>
    <section class="timeline" aria-label="Today's schedule"><div class="tl">${tl}</div></section>
  </div>`;
}

let weekOff=0,selDay=null;
function renderWeek(){
  const today=logicalToday(),W=addDays(monday(today),7*weekOff),wk=iso(W),ts=iso(today),T=Object.entries(state.todos);
  if(selDay===null)selDay=weekOff===0?dowOf(today):0;
  const st=weekStats(W),E=addDays(W,6);
  const dayData=[0,1,2,3,4,5,6].map(i=>{
    const d=addDays(W,i),ds=iso(d),items=itemsFor(d);
    const order=it=>it.kind==="gym"?-1:it.at==null?100:it.at;
    items.sort((a,b)=>order(a)-order(b));
    const act=items.filter(active);
    const td=T.filter(([,t])=>t.date===ds).sort(byCreated);
    const tot=act.length+td.length,dn=act.filter(isDone).length+td.filter(([,t])=>t.doneAt).length;
    return {i,d,ds,items,td,tot,dn};
  });
  const strip=dayData.map(x=>`<button type="button" data-day="${x.i}" aria-pressed="${x.i===selDay}" class="${x.ds===ts?"is-today":""}" aria-label="${DOWL[x.i]} ${x.d.getDate()}, ${x.dn} of ${x.tot} done"><small>${DOW[x.i]}</small><b>${x.d.getDate()}</b><i style="--p:${x.tot?Math.round(x.dn/x.tot*100):0}%"></i></button>`).join("");
  const days=dayData.map(x=>`<article class="day${x.ds===ts?" is-today":""}${x.i===selDay?" sel":""}"><header><b>${DOW[x.i]} ${x.d.getDate()}</b><span>${dayTitle(x.i,x.d)}</span></header>
      <div class="list">${x.items.map(it=>schedRow(it,{dot:true})).join("")}${x.td.map(([id,t])=>todoRow(id,t,today,true)).join("")}</div></article>`).join("");
  const tWeek=T.filter(([,t])=>t.week===wk&&!t.date).sort(byCreated);
  const tCarry=weekOff===0?T.filter(([,t])=>t.week<wk&&!t.doneAt).sort(byCreated):[];
  const swaps=C().days.map((d,dw)=>(d.gym||"").includes("/")?`${gymName(dw,W)} ${DOW[dw]}`:null).filter(Boolean).join(", ");
  return `<header class="vh"><div><p class="eyebrow">${weekOff===0?"This week":weekOff===1?"Next week":weekOff===-1?"Last week":`Week ${isoWeekNo(W)}`}</p><h1>${short(W)} – ${short(E)}</h1></div>
    <div class="vh-actions"><button type="button" class="ghost small toggle" data-off="${wk}" aria-pressed="${offWeek(W)}">Week off</button>${weekOff===0||weekOff===1?`<button type="button" class="ghost" data-view="plan">Plan</button>`:""}<button type="button" class="icon-btn" data-wk="-1" aria-label="Previous week">${ICON.prev}</button>${weekOff?`<button type="button" class="ghost" data-wk="0">Today</button>`:""}<button type="button" class="icon-btn" data-wk="1" aria-label="Next week">${ICON.next}</button></div></header>
  <section class="card"><div class="week-sum">${ring(st.done,st.total,56)}<p><strong>${st.done} of ${st.total} done</strong><span class="muted">Gym ${st.gym} of ${st.gymT}${swaps?` · ${swaps}`:""}</span></p>
    <p class="legend"><span><i class="kd gym"></i>Gym</span><span><i class="kd chore"></i>Every week</span><span><i class="kd rot"></i>Rotation</span><span><i class="kd todo"></i>To-do</span></p></div></section>
  ${offWeek(W)?`<section class="card lite-note"><p><strong>Week off.</strong> Nothing this week counts as missed, and streaks pause.</p></section>`:""}
  <div class="strip" role="group" aria-label="Pick a day">${strip}</div>
  <div class="days">${days}</div>
  <div class="two">
    <section class="card"><h2>Any day this week</h2>${todosList(tWeek,today,"No undated to-dos for this week.")}</section>
    ${weekOff===0?`<section class="card"><h2>Carried over</h2>${todosList(tCarry,today,"Nothing left over from earlier weeks.")}</section>`:""}
  </div>`;
}

let monthOff=0;
const monthSpan=ms=>{if(!ms||!ms.length)return "";const a=[...ms].sort((x,y)=>x-y);return a.length>3&&a.every((v,i)=>!i||v===a[i-1]+1)?`${MONTHS[a[0]-1].slice(0,3)}–${MONTHS[a[a.length-1]-1].slice(0,3)}`:a.map(m=>MONTHS[m-1].slice(0,3)).join(", ")};
function renderChores(){
  const c=C(),today=new Date(),M=new Date(today.getFullYear(),today.getMonth()+monthOff,1),m=M.getMonth()+1,mon=ymOf(M),name=MONTHS[m-1];
  const curN=monthOff===0?(today.getDate()>28?5:Math.ceil(today.getDate()/7)):0;
  let done=0,total=0;
  const weeks=c.rot.map(w=>{
    const its=w.items.filter(it=>inMonth(it.months,m));
    const mins=its.reduce((a,it)=>a+(+it.mins||0),0);
    let h=`<article class="card wk${w.n===curN?" current":""}"><header><div><span class="wk-tag">Week ${w.n} · ${name.slice(0,3)} ${(w.n-1)*7+1}–${w.n*7}${w.n===curN?" · this week":""}</span><h3>${esc(w.title)}</h3></div><span class="min">~${Math.round(mins/5)*5} min</span></header>`;
    [0,1,2,3,4,5,6].forEach(dw=>{
      const g=its.filter(it=>it.dow===dw);if(!g.length)return;
      h+=`<div class="grp"><span class="grp-h">${DOWL[dw]}</span><div class="list">${g.map(it=>{
        const key=`w${w.n}:${it.id}`,ref={store:"months",doc:mon,key},sk=!!skipOf(ref);
        if(!sk){total++;if(checkedAt("months",mon,key))done++}
        return itemRow({...ref,text:it.text,mins:it.mins,seasonal:!!(it.months&&it.months.length)},{skipped:sk});
      }).join("")}</div></div>`;
    });
    return h+"</article>";
  }).join("");
  const once=c.once.map(o=>itemRow({store:"meta",doc:"once",key:"once:"+o.id,text:o.text})).join("");
  const year=MONTHS.map((nm,mi)=>{
    const list=[];c.rot.forEach(w=>w.items.forEach(it=>{if(it.months&&it.months.includes(mi+1))list.push([w.n,it])}));
    const mins=list.reduce((a,[,it])=>a+(+it.mins||0),0);
    return `<div class="mo${mi===today.getMonth()?" current":""}"><h3>${nm}<span>${list.length?`+${mins} min`:""}</span></h3>${list.length?`<ul>${list.map(([n,it])=>`<li><b>Wk ${n}</b><span>${esc(it.text)}</span></li>`).join("")}</ul>`:`<p class="empty" style="margin-top:8px">Nothing extra.</p>`}</div>`;
  }).join("");
  const every=[...(c.daily&&c.daily.text?[`<li><span class="kk">Daily</span><span>${esc(c.daily.text)}</span></li>`]:[]),
    ...[0,1,2,3,4,5,6].map(dw=>{const ws=c.weekly.filter(w=>w.dow===dw);return ws.length?`<li><span class="kk">${DOWL[dw]}</span><span>${ws.map(w=>esc(w.text)+(w.every>1?" (every other week)":"")+(w.months&&w.months.length?` (${monthSpan(w.months)})`:"")).join(". ")}.</span></li>`:""})].join("");
  return `<header class="vh"><div><p class="eyebrow">Chore rotation</p><h1>${name}</h1></div>
    <div class="vh-actions"><button type="button" class="icon-btn" data-mo="-1" aria-label="Previous month">${ICON.prev}</button>${monthOff?`<button type="button" class="ghost" data-mo="0">This month</button>`:""}<button type="button" class="icon-btn" data-mo="1" aria-label="Next month">${ICON.next}</button></div></header>
  <section class="card"><div class="week-sum">${ring(done,total,56)}<p><strong>${done} of ${total} done</strong><span class="muted">Week 1 is the 1st–7th, Week 2 the 8th–14th, and so on. The 29th–31st are catch-up days.</span></p></div></section>
  <div class="weeks">${weeks}</div>
  <div class="two">
    <section class="card"><header><h2>Every week</h2><button type="button" class="ghost small" data-view="edit" data-etab="weekly">Edit</button></header>
      <ul class="ref">${every}
        <li><span class="kk">Dec–Mar</span><span>After each snowfall, shovel and salt the driveway, walk and steps. Keep the furnace and dryer vents outside clear.</span></li>
      </ul>
      <h2>When guests stay</h2>
      <ul class="ref">
        <li><span class="kk">Before</span><span>Fresh sheets, towels out, guest bathroom cleaned top to bottom, toilet paper and soap stocked, quick vacuum and dust of their room. About 45 min, the day before.</span></li>
        <li><span class="kk">After</span><span>Wash the guest sheets and towels, clean the guest bathroom, empty the bins, remake the bed.</span></li>
      </ul>
    </section>
    <section class="card"><h2>One-time setup</h2><p class="note">Do these once, then they stay done.</p><div class="list">${once}</div></section>
  </div>
  <section class="card"><h2>Year at a glance</h2><div class="year">${year}</div></section>`;
}

function reviewHtml(today,weeks=4){
  const slip=slipping(today,weeks);
  if(!slip.length)return `<p class="empty">Nothing done less than half the time over the last ${weeks} finished weeks.</p>`;
  const c=C();
  return `<p class="note">Done less than half the time over the last ${weeks} finished weeks. Change the plan so it fits your real week.</p><div class="rv-list">${slip.map(s=>{
    const wi=c.weekly.findIndex(w=>w.id===s.g),w=c.weekly[wi];
    const stat=[`done ${s.done} of ${s.of}`,s.skipped?`skipped ${s.skipped}`:"",s.missed?`missed ${s.missed}`:""].filter(Boolean).join(" · ");
    const acts=w?`${w.every>1?"":`<button type="button" class="ghost small" data-rv="every" data-i="${wi}">Every other week</button>`}<button type="button" class="ghost small" data-edit="weekly:${wi}">Change day</button><button type="button" class="ghost small" data-rv="drop" data-i="${wi}">Remove</button>`
      :s.daily?`<button type="button" class="ghost small" data-edit="daily">Edit</button>`
      :`<button type="button" class="ghost small" data-view="edit" data-etab="schedule">Change gym days</button>`;
    return `<div class="rv-row"><span class="txt">${esc(s.name)}<span class="sub">${stat}</span></span><span class="cu-acts">${acts}</span></div>`;
  }).join("")}</div>`;
}
function reviewAction(b){
  const n=JSON.parse(JSON.stringify(C())),i=+b.dataset.i,w=n.weekly[i];if(!w)return;
  if(b.dataset.rv==="every"){w.every=2;w.parity=isoWeekNo(logicalToday())%2;saveConfig(n,"Now every other week")}
  else{n.weekly.splice(i,1);saveConfig(n,`Removed "${w.text.length>36?w.text.slice(0,36)+"…":w.text}"`)}
}
// How far back History looks; kept on this device. Four weeks reads as a month.
const HR_KEY="scheduler-history-weeks";
let hWeeks=(()=>{try{return Number(localStorage.getItem(HR_KEY))||4}catch(e){return 4}})();
// Everything left unticked on past days in the range, one entry per item with the dates it was missed.
// Skipped items, minimum-day items and weeks off are not missed.
function missedIn(today,weeks){
  const ts=iso(today),cur=monday(today),S=startWeek(),m=new Map();
  for(let k=0;k<weeks;k++){
    const W=addDays(cur,-7*k);if(W<S)break;
    for(let i=0;i<7;i++){
      const d=addDays(W,i);if(iso(d)>=ts)continue;
      ownItems(d).forEach(it=>{
        if(it.extra||it.skipped||isDone(it))return;
        const g=it.group||it.key,e=m.get(g)||{name:it.kind==="gym"?`Gym on ${DOWL[dowOf(d)]}`:it.text,kind:it.kind,days:[]};
        e.days.push(d);m.set(g,e);
      });
    }
  }
  return [...m.values()].sort((x,y)=>y.days.length-x.days.length);
}
function renderHistory(){
  const c=C(),today=logicalToday(),cur=monday(today),S=startWeek(),N=hWeeks;
  const rows=[];
  for(let k=0;k<N;k++){const W=addDays(cur,-7*k);if(W<S)break;rows.push([W,weekStats(W),offWeek(W)])}
  const cs=weekStats(cur),offN=rows.filter(r=>r[2]).length;
  let td=0,tt=0;rows.forEach(([,st,off])=>{if(!off){td+=st.done;tt+=st.total}});
  const mon=ymOf(today),m=today.getMonth()+1;let rd=0,rt=0;
  c.rot.forEach(w=>w.items.forEach(it=>{if(!inMonth(it.months,m))return;const ref={store:"months",doc:mon,key:`w${w.n}:${it.id}`};if(skipOf(ref))return;rt++;if(isDone(ref))rd++}));
  const streaks=groups().map(g=>({name:g.name,...streak(g,today)})).filter(x=>x.n>=2).sort((x,y)=>y.n-x.n).slice(0,8);
  const pct=x=>x.total?Math.round(x.done/x.total*100):0;
  const miss=missedIn(today,N),missN=miss.reduce((t,e)=>t+e.days.length,0);
  const range=[[4,"4 weeks"],[8,"8 weeks"],[12,"12 weeks"],[26,"6 months"]];
  return `<header class="vh"><div><p class="eyebrow">Last ${N} weeks${offN?` · ${offN} off`:""}</p><h1>History</h1></div></header>
  <div class="seg" role="group" aria-label="How far back">${range.map(([n,l])=>`<button type="button" data-hrange="${n}" aria-pressed="${n===N}">${l}</button>`).join("")}</div>
  <div class="tiles">
    <div class="tile"><b>${tt?Math.round(td/tt*100):0}%</b><span>Done in the last ${N} weeks (${td} of ${tt})${offN?`, not counting ${offN} week${offN===1?"":"s"} off`:""}</span></div>
    <div class="tile"><b>${pct(cs)}%</b><span>This week so far (${cs.done} of ${cs.total})</span></div>
    <div class="tile"><b>${cs.gym} of ${cs.gymT}</b><span>Gym sessions this week</span></div>
    <div class="tile"><b>${rd} of ${rt}</b><span>${MONTHS[m-1]} rotation items done</span></div>
  </div>
  <section class="card"><h2>Week by week</h2>
    <div class="hrows">${rows.map(([W,st,off],i)=>`<div class="hrow${i===0?" cur":""}${off?" off":""}"><span class="w">${i===0?"This week":short(W)}</span>${off?`<span class="offlbl">Week off</span>`:`${meter(st.done,st.total)}<span class="p">${pct(st)}%</span>`}<span class="g">${off?"":`Gym ${st.gym}/${st.gymT}`}</span><button type="button" class="ghost small toggle" data-off="${iso(W)}" aria-pressed="${off}" aria-label="${off?"Count the week of "+short(W)+" again":"Mark the week of "+short(W)+" as a week off"}">Off</button></div>`).join("")}</div>
    <p class="note">Away for a week? Tap Off and nothing in it counts as missed; streaks pause instead of breaking. You can also mark a week off ahead of time on the Week screen.</p>
  </section>
  <section class="card"><header><h2>Missed in the last ${N} weeks</h2>${missN?`<span class="count">${missN} in all</span>`:""}</header>
    ${miss.length?`<div class="rv-list">${miss.slice(0,25).map(e=>{const ds=e.days.sort((x,y)=>y-x),shown=ds.slice(0,4).map(short).join(", ")+(ds.length>4?` and ${ds.length-4} more`:"");return `<div class="rv-row"><span class="txt"><i class="kd ${e.kind}"></i>${esc(e.name)}<span class="sub">${ds.length} time${ds.length===1?"":"s"} · ${shown}</span></span></div>`}).join("")}</div>${miss.length>25?`<p class="note">And ${miss.length-25} more items.</p>`:""}`:`<p class="empty">Nothing missed. Skipped items, minimum days and weeks off don't count.</p>`}
  </section>
  <div class="two">
    <section class="card"><h2>Streaks</h2>${streaks.length?`<ul class="rank">${streaks.map(x=>`<li><span>${esc(x.name)}</span><b>${x.n} ${x.unit}</b></li>`).join("")}</ul>`:`<p class="empty">No streaks yet. Anything you do two weeks in a row (two days for the daily tidy) shows up here.</p>`}</section>
    <section class="card"><h2>Keeps slipping</h2>${reviewHtml(today,N)}</section>
  </div>`;
}

// ---------- edit view ----------
const KINDS=[["work","Work"],["task","Tasks"],["gym","Gym"],["life","Meals and life"],["rest","Rest and sleep"]];
let editTab="schedule",editDay=null;
const erow=(spec,main,sub,lead="")=>`<button type="button" class="erow" data-edit="${spec}">${lead}<span class="et"><b>${esc(main)}</b>${sub?`<small>${esc(sub)}</small>`:""}</span>${ICON.chev}</button>`;
const addBtn=(spec,label)=>`<button type="button" class="ghost small add-row" data-edit="${spec}">${ICON.plus} ${label}</button>`;
const itemSub=(dw,it)=>{const b=blockOf(dw,it.at);return [DOWL[dw],b?`${fmtT(b.s)} ${b.l}`:"any time",it.mins?`${it.mins} min`:"",it.every>1?"every other week":"",monthSpan(it.months)].filter(Boolean).join(" · ")};
function renderEdit(){
  const c=C();
  if(editDay===null)editDay=dowOf(logicalToday());
  const tabs=[["schedule","Schedule"],["weekly","Every week"],["rotation","Rotation"],["once","One-time"]];
  let body="";
  if(editTab==="schedule"){
    const d=c.days[editDay];
    body=`<div class="seg days7" role="group" aria-label="Day">${DOW.map((n,i)=>`<button type="button" data-eday="${i}" aria-pressed="${i===editDay}">${n}</button>`).join("")}</div>
    <section class="card"><header><h2>${DOWL[editDay]}</h2></header>
      <div class="erows">${erow(`day:${editDay}`,`${d.t} day`,d.gym?`Gym: ${d.gym}`:"Rest day, no gym")}</div>
      <span class="grp-h">Time blocks</span>
      <div class="erows">${d.b.map((b,i)=>erow(`block:${editDay}:${i}`,b.l,`${fmtT(b.s)} – ${fmtT(b.e)}${b.sub?` · ${b.sub}`:""}`,`<i class="kdot k-${b.k}"></i>`)).join("")}</div>
      ${addBtn(`block:${editDay}:new`,"Add a time block")}
    </section>`;
  }else if(editTab==="weekly"){
    body=`<section class="card"><h2>Every day</h2><div class="erows">${erow("daily",c.daily&&c.daily.text?c.daily.text:"Nothing daily",c.daily&&c.daily.text?`${c.daily.mins||0} min`:"Tap to add one")}</div></section>
    <section class="card"><header><h2>Every week</h2></header>
      ${[0,1,2,3,4,5,6].map(dw=>{const ws=c.weekly.map((w,i)=>[w,i]).filter(([w])=>w.dow===dw);return ws.length?`<span class="grp-h">${DOWL[dw]}</span><div class="erows">${ws.map(([w,i])=>erow(`weekly:${i}`,w.text,itemSub(dw,w).replace(DOWL[dw]+" · ",""))).join("")}</div>`:""}).join("")}
      ${addBtn("weekly:new","Add a weekly chore")}
    </section>`;
  }else if(editTab==="rotation"){
    body=`<p class="note">Week 1 runs on the 1st–7th of each month, Week 2 the 8th–14th, and so on.</p><div class="weeks">${c.rot.map((w,wi)=>`<section class="card"><header><div><span class="wk-tag">Week ${w.n}</span></div></header>
      <div class="erows">${erow(`rtitle:${wi}`,w.title,"Focus area")}</div>
      <div class="erows">${w.items.map((it,ii)=>erow(`rot:${wi}:${ii}`,it.text,itemSub(it.dow,it))).join("")}</div>
      ${addBtn(`rot:${wi}:new`,"Add an item")}</section>`).join("")}</div>`;
  }else{
    body=`<section class="card"><h2>One-time setup</h2><div class="erows">${c.once.map((o,i)=>erow(`once:${i}`,o.text,"")).join("")}</div>${addBtn("once:new","Add a one-time task")}</section>`;
  }
  return `<header class="vh"><div><p class="eyebrow">Edit</p><h1>Your plan</h1></div></header>
  <p class="note">Changes save straight away and sync to your other devices. Rewording something keeps its ticks and history.</p>
  <div class="seg" role="group" aria-label="What to edit">${tabs.map(([k,l])=>`<button type="button" data-etab="${k}" aria-pressed="${k===editTab}">${l}</button>`).join("")}</div>
  ${body}
  <section class="card"><h2>On this device</h2><div class="erows"><button type="button" class="erow" data-badge><span class="et"><b>Count on the app icon</b><small>${badgeOn()?"Shows how many things are left today.":"Show how many things are left today, like unread messages."}</small></span><span class="pill${badgeOn()?" on":""}">${badgeOn()?"On":"Off"}</span></button></div></section>
  <section class="card"><h2>Start over</h2><p class="note">Put back the original schedule, chores and rotation. Your ticks and to-dos stay.</p><div><button type="button" class="ghost" data-reset${state.config?"":" disabled"}>Restore the original plan</button></div></section>`;
}

// ---------- plan the week ----------
// From Saturday on, plan next week; earlier in the week, plan the rest of this one.
const planStart=()=>{const t=logicalToday();return dowOf(t)>=5?addDays(monday(t),7):monday(t)};
function renderPlan(){
  const W=planStart(),P=addDays(W,-7),pOff=offWeek(P),st=weekStats(P),wk=iso(W),T=Object.entries(state.todos);
  const missed=[];let skipped=0;
  for(let i=0;i<7;i++){const d=addDays(P,i);ownItems(d).forEach(it=>{if(it.extra)return;if(it.skipped)skipped++;else if(!isDone(it))missed.push([d,it])})}
  // One line per item, with the days it was missed.
  const gm=new Map();missed.forEach(([d,it])=>{const g=gm.get(it.text)||[it.text,it.kind,[]];g[2].push(DOW[dowOf(d)]);gm.set(it.text,g)});
  const grouped=[...gm.values()].sort((a,b)=>b[2].length-a[2].length);
  const carry=T.filter(([,t])=>t.week<wk&&!t.doneAt).sort(byCreated);
  const days=[0,1,2,3,4,5,6].map(i=>{
    const d=addDays(W,i),ds=iso(d),its=itemsFor(d).filter(x=>active(x)&&!x.extra),lite=liteOn(ds);
    const mins=its.reduce((a,x)=>a+(+x.mins||0),0),n=its.length+T.filter(([,t])=>t.date===ds).length;
    return `<div class="pl-day"><div class="pl-name"><b>${DOW[i]} ${d.getDate()}</b><span>${esc(dayTitle(i,d))}</span></div><span class="pl-load">${n} item${n===1?"":"s"}${mins?` · ${dur(mins/60)}`:""}</span><button type="button" class="ghost small toggle" data-lite="${ds}" aria-pressed="${lite}">Minimum day</button></div>`;
  }).join("");
  return `<header class="vh"><div><p class="eyebrow">Plan the week</p><h1>Week of ${short(W)}</h1></div></header>
  <section class="card"><h2>1. Last week</h2><div class="week-sum">${ring(st.done,st.total,56)}<p><strong>${st.done} of ${st.total} done</strong><span class="muted">${pOff?"Marked as a week off":`Gym ${st.gym} of ${st.gymT}${skipped?` · ${skipped} skipped`:""}`}</span></p></div>
    ${missed.length?`<span class="grp-h">Didn't happen</span><ul class="pl-missed">${grouped.slice(0,10).map(([t,k,ds])=>`<li><i class="kd ${k}"></i><span>${esc(t)}</span><b>${ds.length>2?`${ds.length} days`:ds.join(", ")}</b></li>`).join("")}${grouped.length>10?`<li class="more">and ${grouped.length-10} more</li>`:""}</ul><p class="note">If the same things keep landing here, History shows what keeps slipping and can make it lighter.</p>`:`<p class="note">Nothing missed last week.</p>`}
  </section>
  <section class="card"><h2>2. Carried-over to-dos</h2>${carry.length?`<div class="rv-list">${carry.map(([id,t])=>`<div class="rv-row"><span class="txt">${esc(t.title)}<span class="sub">From the week of ${short(parse(t.week))}</span></span><span class="cu-acts"><button type="button" class="ghost small" data-carry="${esc(id)}">Do in the week ahead</button><button type="button" class="ghost small" data-del="${esc(id)}">Drop</button></span></div>`).join("")}</div>`:`<p class="empty">Nothing carried over.</p>`}
    <div><button type="button" class="ghost small add-row" data-open-add>${ICON.plus} Add a to-do</button></div></section>
  <section class="card"><header><h2>3. The week ahead</h2><button type="button" class="ghost small toggle" data-off="${wk}" aria-pressed="${offWeek(W)}">Whole week off</button></header><p class="note">Busy day coming? Make it a minimum day now: just the gym and the daily item, and the rest won't count as missed.</p><div class="pl-days">${days}</div></section>
  <div class="pl-finish"><button type="button" class="primary" data-plan-done>Done planning</button></div>`;
}
function carryTodo(id){
  const t=state.todos[id];if(!t)return;
  const prev={...t},data={...t,week:iso(planStart()),date:null};
  state.todos={...state.todos,[id]:data};persist("todos/"+id,data);render();
  toast("Moved to the week ahead",()=>{state.todos={...state.todos,[id]:prev};persist("todos/"+id,prev);render()});
}
// Ticks the "Plan the week" chore if today has one.
function finishPlan(){
  const it=itemsFor(logicalToday()).find(i=>active(i)&&!isDone(i)&&/plan the week/i.test(i.text));
  if(it)toggle(it.store,it.doc,it.key,true);
  setView("today");toast(it?"Week planned and ticked off":"Week planned");
}

// ---------- count on the app icon ----------
// Works for the home-screen app on iPhone (iOS 16.4 or later, after allowing notifications) and
// for installed apps on a computer. It updates while the app is open and when you leave it.
const BADGE_KEY="scheduler-badge";
const badgeOn=()=>{try{return localStorage.getItem(BADGE_KEY)==="1"}catch(e){return false}};
function leftToday(){
  const now=logicalToday(),ds=iso(now);
  return itemsFor(now).filter(i=>active(i)&&!isDone(i)).length+Object.values(state.todos).filter(t=>t.date===ds&&!t.doneAt).length;
}
function updateBadge(){
  if(!badgeOn()||!("setAppBadge" in navigator)||mode==="signedout"||mode==="connecting")return;
  const n=leftToday();(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{});
}
async function toggleBadge(){
  if(badgeOn()){
    try{localStorage.removeItem(BADGE_KEY)}catch(e){}
    if("clearAppBadge" in navigator)navigator.clearAppBadge().catch(()=>{});
    render();toast("Icon count off");return;
  }
  if(!("setAppBadge" in navigator)){toast("This browser can't show a count on the icon. On iPhone, open Scheduler from its home-screen icon (iOS 16.4 or later) and try again.");return}
  if("Notification" in window&&Notification.permission!=="granted"){
    const p=await Notification.requestPermission().catch(()=>"denied");
    if(p!=="granted"){toast("Allow notifications for Scheduler in Settings, then try again. It only uses them for the count.");return}
  }
  try{localStorage.setItem(BADGE_KEY,"1")}catch(e){}
  render();toast("The icon now shows what's left today");
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)updateBadge()});

const VIEWS=["today","week","chores","history","edit","plan"];
let view="today";
function setView(v){
  if(!VIEWS.includes(v))return;
  view=v;try{history.replaceState(null,"","#"+v)}catch(_){}
  render();
  const main=document.getElementById("view");main.scrollTop=0;window.scrollTo(0,0);
}
function render(){
  const a=document.activeElement,fid=a&&a.id&&a.closest&&a.closest("#view")?a.id:null;
  document.body.dataset.mode=mode;
  document.querySelectorAll("[data-view].tab,[data-view].edit-btn").forEach(t=>{if(t.dataset.view===view)t.setAttribute("aria-current","page");else t.removeAttribute("aria-current")});
  const main=document.getElementById("view");
  if(mode==="signedout"){
    main.innerHTML=`<section class="card gate"><img src="icon.svg" alt="" width="56" height="56"><h1>Your week, on every device</h1><p class="note">Sign in once on each phone and computer. Your schedule, chores and to-dos stay in step.</p><button type="button" id="signin" class="primary">Sign in with Google</button><p class="note" id="gate-msg" role="status"></p></section>`;
    return;
  }
  main.innerHTML=`<div class="view">${{today:renderToday,week:renderWeek,chores:renderChores,history:renderHistory,edit:renderEdit,plan:renderPlan}[view]()}</div>`;
  if(fid){const el=document.getElementById(fid);if(el)el.focus({preventScroll:true})}
  updateBadge();
}

// ---------- dialogs ----------
const anyOpen=()=>!!document.querySelector("dialog[open]");
document.querySelectorAll("dialog.sheet").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));

// New to-do
const sheet=document.getElementById("sheet");
function buildWhen(){
  const today=logicalToday(),W=monday(today),opts=[[`d:${iso(today)}`,"Today"],[`d:${iso(addDays(today,1))}`,"Tomorrow"]];
  for(let i=dowOf(today)+2;i<7;i++)opts.push([`d:${iso(addDays(W,i))}`,DOWL[i]]);
  opts.push([`w:${iso(W)}`,"This week"],[`w:${iso(addDays(W,7))}`,"Next week"]);
  const box=document.getElementById("when"),prev=(box.querySelector("input:checked")||{}).value;
  const pick=opts.some(o=>o[0]===prev)?prev:opts[0][0];
  box.innerHTML=opts.map(([v,l],i)=>`<label class="chip"><input type="radio" name="when" id="when-${i}" value="${v}"${v===pick?" checked":""}><span>${l}</span></label>`).join("");
}
function openAdd(){
  if(mode==="signedout")return;
  buildWhen();document.getElementById("add-title").value="";
  if(!sheet.open)sheet.showModal();
  document.getElementById("add-title").focus();
}
document.getElementById("add").addEventListener("submit",e=>{
  e.preventDefault();
  const inp=document.getElementById("add-title"),v=inp.value.trim();if(!v)return;
  const when=(document.querySelector("#when input:checked")||{}).value;if(!when)return;
  addTodo(v,when);sheet.close();toast(`Added "${v.length>40?v.slice(0,40)+"…":v}"`);
});

// Move or skip
const moveDlg=document.getElementById("move"),moveForm=document.getElementById("move-form");
let mvItem=null;
function openMove(ref){
  const[store,doc,key,od]=ref.split("|"),odD=parse(od);
  const it=ownItems(odD).find(i=>i.store===store&&i.key===key);if(!it)return;
  mvItem=it;
  const W=monday(odD),days=[];
  for(let i=0;i<7;i++){const d=addDays(W,i);if(store==="months"&&ymOf(d)!==doc)continue;days.push(iso(d))}
  const ts=iso(logicalToday()),sk=!!skipOf(it),mv=moveOf(it)||od;
  const pick=mv!==od?mv:days.includes(ts)&&ts!==od?ts:days.find(d=>d>od)||od;
  const nm=it.text.length>70?it.text.slice(0,70)+"…":it.text;
  moveForm.innerHTML=`<div class="grab" aria-hidden="true"></div><h2 id="move-title">Move or skip</h2>
    <p class="mv-item"><i class="kd ${it.kind}"></i>${esc(nm)}<span class="sub">Usually ${DOWL[dowOf(odD)]}${sk?" · skipped this time":mv!==od?` · moved to ${DOWL[dowOf(parse(mv))]}`:""}</span></p>
    <fieldset class="field"><legend>Do it on</legend><div class="chips">${days.map(d=>{const x=parse(d);return `<label class="chip"><input type="radio" name="to" value="${d}"${d===pick?" checked":""}><span>${DOW[dowOf(x)]} ${x.getDate()}${d===od?" · usual":d===ts?" · today":""}</span></label>`}).join("")}</div>
    <small class="hint">${store==="months"?"Rotation items can move within this week and month.":"Moves stay within this week."} When you tick it off, its usual day shows it as made up.</small></fieldset>
    <div class="sheet-actions three"><button type="button" class="ghost" data-close>Cancel</button><button type="button" class="ghost" data-skip>${sk?"Don't skip":"Skip this time"}</button><button type="submit" class="primary">${sk?"Do it then":"Move"}</button></div>`;
  if(!moveDlg.open)moveDlg.showModal();
  const first=moveForm.querySelector("input:checked");if(first)first.focus();
}
function placeWithUndo(it,mv,sk,msg){
  const prevMv=moveOf(it)||null,prevSk=skipOf(it)||null;
  setPlace(it,mv,sk);moveDlg.close();
  toast(msg,()=>setPlace(it,prevMv,prevSk));
}
moveForm.addEventListener("submit",e=>{
  e.preventDefault();if(!mvItem)return;
  const to=(moveForm.querySelector("input[name=to]:checked")||{}).value||mvItem.od;
  placeWithUndo(mvItem,to,null,to===mvItem.od?`Back on ${DOWL[dowOf(parse(to))]}`:`Moved to ${DOWL[dowOf(parse(to))]}`);
});
moveForm.addEventListener("click",e=>{
  if(!e.target.closest("[data-skip]")||!mvItem)return;
  const sk=!!skipOf(mvItem);
  placeWithUndo(mvItem,null,sk?null:new Date().toISOString(),sk?"No longer skipped":"Skipped this time");
});

// Edit an item of the plan
const edDlg=document.getElementById("editor"),edForm=document.getElementById("ed-form");
let edSpec=null;
const hhmm=h=>{const t=((h%24)+24)%24,hh=Math.floor(t),mm=Math.round((t-hh)*60);return pad(hh)+":"+pad(mm)};
const fromHHMM=v=>{const[a,b]=String(v).split(":").map(Number);return a+(b||0)/60};
const field=(label,inner,hint)=>`<label class="field"><span>${label}</span>${inner}${hint?`<small class="hint">${hint}</small>`:""}</label>`;
const txt=(name,v,o="")=>`<input type="text" name="${name}" value="${esc(v||"")}" ${o}>`;
const sel=(name,opts,v)=>`<select name="${name}">${opts.map(([k,l])=>`<option value="${k}"${String(k)===String(v)?" selected":""}>${esc(l)}</option>`).join("")}</select>`;
const whenOpts=(dw,at)=>{const b=blockOf(dw,at);return [["","Any time that day"],...C().days[dw].b.map(x=>[x.s,`${fmtT(x.s)} · ${x.l}`])].map(([k,l])=>`<option value="${k}"${b&&k===b.s?" selected":""}>${esc(l)}</option>`).join("")};
const monthsField=ms=>`<fieldset class="field"><legend>Months</legend><div class="chips months">${MONTHS.map((n,i)=>`<label class="chip"><input type="checkbox" name="mo" value="${i+1}"${ms&&ms.includes(i+1)?" checked":""}><span>${n.slice(0,3)}</span></label>`).join("")}</div><small class="hint">Leave them all off for every month.</small></fieldset>`;
const oftenSel=it=>{const tp=isoWeekNo(logicalToday())%2;return sel("every",[["1","Every week"],["2a","Every other week, starting this week"],["2b","Every other week, starting next week"]],it.every>1?((it.parity||0)===tp?"2a":"2b"):"1")};
const choreFields=(it,minsOnly,weekly)=>field("What",txt("text",it.text,'required maxlength="160"'))
  +(minsOnly?"":`<div class="row2">${field("Day",sel("dow",DOWL.map((d,i)=>[i,d]),it.dow))}${field("Block",`<select name="at">${whenOpts(it.dow,it.at)}</select>`)}</div>`)
  +(weekly?field("How often",oftenSel(it)):"")
  +field("Minutes",`<input type="number" name="mins" inputmode="numeric" min="0" max="600" value="${it.mins||""}">`)
  +(minsOnly?"":monthsField(it.months));
function openEditor(spec){
  const c=C(),[type,a,b]=spec.split(":"),isNew=(b===undefined?a:b)==="new";
  let title="",body="",canDel=!isNew;
  if(type==="day"){const d=c.days[+a];title=DOWL[+a];canDel=false;
    body=field("Kind of day",txt("t",d.t,'required maxlength="20"'),"Shown at the top of the day, like Office, Home or Off.")
      +field("Gym session",txt("gym",d.gym,'maxlength="40"'),"Leave it empty for a rest day. Two names with a slash, like Push/Pull, swap every week.");}
  else if(type==="block"){const d=c.days[+a],last=d.b[d.b.length-1],x=isNew?{s:last?Math.min(last.e,23):12,e:last?Math.min(last.e+1,24):13,k:"task",l:"",sub:""}:d.b[+b];
    title=isNew?`New block, ${DOWL[+a]}`:`${DOWL[+a]}, ${fmtT(x.s)}`;
    body=`<div class="row2">${field("Starts",`<input type="time" name="s" value="${hhmm(x.s)}" required>`)}${field("Ends",`<input type="time" name="e" value="${hhmm(x.e)}" required>`)}</div>`
      +field("What",txt("l",x.l,'required maxlength="60"'))+field("Detail",txt("sub",x.sub,'maxlength="60"'),"Optional, like 7 AM – 5 PM.")+field("Kind",sel("k",KINDS,x.k));}
  else if(type==="daily"){title="Every day";canDel=false;const d=c.daily||{text:"",mins:15};
    body=field("What",txt("text",d.text,'maxlength="160"'),"Leave it empty to turn the daily item off.")+field("Minutes",`<input type="number" name="mins" inputmode="numeric" min="0" max="600" value="${d.mins||""}">`);}
  else if(type==="weekly"){const it=isNew?{text:"",dow:5,at:9,mins:15,months:[]}:c.weekly[+a];title=isNew?"New weekly chore":"Weekly chore";body=choreFields(it,false,true);}
  else if(type==="rot"){const W=c.rot[+a],it=isNew?{text:"",dow:5,at:9,mins:15,months:[]}:W.items[+b];title=isNew?`New item, Week ${W.n}`:`Week ${W.n}: ${W.title}`;body=choreFields(it);}
  else if(type==="rtitle"){title=`Week ${c.rot[+a].n}`;canDel=false;body=field("Focus area",txt("title",c.rot[+a].title,'required maxlength="60"'));}
  else if(type==="once"){title=isNew?"New one-time task":"One-time task";body=field("What",txt("text",isNew?"":c.once[+a].text,'required maxlength="200"'));}
  edSpec=spec;
  edForm.innerHTML=`<div class="grab" aria-hidden="true"></div><h2 id="ed-title">${esc(title)}</h2>${body}<p class="err" id="ed-err" role="alert"></p>
    <div class="sheet-actions${canDel?" three":""}">${canDel?`<button type="button" class="ghost danger" data-ed-del>Delete</button>`:""}<button type="button" class="ghost" data-close>Cancel</button><button type="submit" class="primary">${isNew?"Add":"Save"}</button></div>`;
  if(!edDlg.open)edDlg.showModal();
  const f=edForm.querySelector("input[type=text],input[type=time]");if(f&&matchMedia("(pointer:fine)").matches)f.focus();
}
edForm.addEventListener("change",e=>{
  if(e.target.name!=="dow")return;
  const at=edForm.elements.at;if(at)at.innerHTML=whenOpts(+e.target.value,at.value===""?null:+at.value);
});
function readChore(f,it){
  it.text=f.text.value.trim();it.mins=Math.max(0,Math.round(+f.mins.value||0));
  if(f.dow){it.dow=+f.dow.value;it.at=f.at.value===""?null:+f.at.value;it.months=[...edForm.querySelectorAll("input[name=mo]:checked")].map(x=>+x.value)}
  if(f.every){const v=f.every.value,tp=isoWeekNo(logicalToday())%2;if(v==="1"){delete it.every;delete it.parity}else{it.every=2;it.parity=v==="2a"?tp:1-tp}}
  return it;
}
edForm.addEventListener("submit",e=>{
  e.preventDefault();
  const n=JSON.parse(JSON.stringify(C())),f=edForm.elements,[type,a,b]=edSpec.split(":"),isNew=(b===undefined?a:b)==="new";
  const err=m=>{document.getElementById("ed-err").textContent=m};
  let msg="Saved";
  if(type==="day"){n.days[+a].t=f.t.value.trim();n.days[+a].gym=f.gym.value.trim()}
  else if(type==="block"){
    const s=fromHHMM(f.s.value);let en=fromHHMM(f.e.value);if(en<=s)en+=24;
    const x={s,e:en,k:f.k.value,l:f.l.value.trim(),sub:f.sub.value.trim()};
    if(en-s>16)return err("A block can be 16 hours at most. Check the times.");
    const bl=n.days[+a].b;if(isNew)bl.push(x);else bl[+b]=x;bl.sort((p,q)=>p.s-q.s);msg=isNew?"Block added":"Saved";
  }
  else if(type==="daily")n.daily={text:f.text.value.trim(),mins:Math.max(0,Math.round(+f.mins.value||0))};
  else if(type==="weekly"){const it=readChore(f,isNew?{}:n.weekly[+a]);if(!it.text)return err("Write what needs doing.");if(isNew){it.id=newKey(it.text);n.weekly.push(it);msg="Chore added"}}
  else if(type==="rot"){const W=n.rot[+a],it=readChore(f,isNew?{}:W.items[+b]);if(!it.text)return err("Write what needs doing.");if(isNew){it.id=newKey(it.text);W.items.push(it);msg="Item added"}}
  else if(type==="rtitle")n.rot[+a].title=f.title.value.trim();
  else if(type==="once"){const t=f.text.value.trim();if(!t)return err("Write what needs doing.");if(isNew){n.once.push({id:newKey(t),text:t});msg="Task added"}else n.once[+a].text=t}
  edDlg.close();saveConfig(n,msg);
});
edForm.addEventListener("click",e=>{
  if(!e.target.closest("[data-ed-del]"))return;
  const n=JSON.parse(JSON.stringify(C())),[type,a,b]=edSpec.split(":");
  let what="";
  if(type==="block"){what=n.days[+a].b[+b].l;n.days[+a].b.splice(+b,1)}
  else if(type==="weekly"){what=n.weekly[+a].text;n.weekly.splice(+a,1)}
  else if(type==="rot"){what=n.rot[+a].items[+b].text;n.rot[+a].items.splice(+b,1)}
  else if(type==="once"){what=n.once[+a].text;n.once.splice(+a,1)}
  edDlg.close();saveConfig(n,`Deleted "${what.length>36?what.slice(0,36)+"…":what}"`);
});

// ---------- toast with undo ----------
let toastTimer=null;
function toast(msg,undo){
  let el=document.getElementById("toast");
  if(!el){el=document.createElement("div");el.id="toast";el.className="toast";el.setAttribute("role","status");document.body.appendChild(el)}
  el.innerHTML=`<span>${esc(msg)}</span>${undo?`<button type="button" id="toast-undo">Undo</button>`:""}`;
  el.hidden=false;
  if(undo)document.getElementById("toast-undo").onclick=()=>{undo();el.hidden=true};
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true},undo?6000:Math.max(2500,msg.length*60));
}
function deleteWithUndo(id){
  const t=state.todos[id];if(!t)return;
  delTodo(id);
  toast(`Deleted "${t.title.length>40?t.title.slice(0,40)+"…":t.title}"`,()=>{state.todos={...state.todos,[id]:t};persist("todos/"+id,t);render()});
}

// ---------- events ----------
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.closest("dialog"))return;
  if(t.dataset&&t.dataset.k!==undefined)toggle(t.dataset.s,t.dataset.d,t.dataset.k,t.checked);
  else if(t.dataset&&t.dataset.todo!==undefined)toggleTodo(t.dataset.todo,t.checked);
});
document.addEventListener("click",e=>{
  const b=e.target.closest("button,a[data-view]");if(!b||b.closest("form#move-form,form#ed-form")&&!b.matches("[data-close]"))return;
  if(b.matches("a[data-view]")){e.preventDefault();setView(b.dataset.view);return}
  if(b.id==="signin")signIn();
  else if(b.id==="signout"){if(fb)fb.A.signOut(fb.auth)}
  else if(b.dataset.close!==undefined){const d=b.closest("dialog");if(d)d.close()}
  else if(b.dataset.cu!==undefined)catchAction(b);
  else if(b.dataset.hrange!==undefined){hWeeks=Number(b.dataset.hrange);try{localStorage.setItem(HR_KEY,String(hWeeks))}catch(e){}render()}
  else if(b.dataset.off!==undefined){const wk=b.dataset.off,on=b.getAttribute("aria-pressed")!=="true";withUndo("weeks",wk,()=>setOff(wk,on),on?`Week of ${short(parse(wk))} marked off`:`Week of ${short(parse(wk))} counts again`)}
  else if(b.dataset.lite!==undefined){const ds=b.dataset.lite,on=b.getAttribute("aria-pressed")!=="true",nm=DOWL[dowOf(parse(ds))];withUndo("weeks",iso(monday(parse(ds))),()=>setLite(ds,on),on?`${nm} is a minimum day`:`${nm} is a full day again`)}
  else if(b.dataset.rv!==undefined)reviewAction(b);
  else if(b.dataset.carry!==undefined)carryTodo(b.dataset.carry);
  else if(b.dataset.planDone!==undefined)finishPlan();
  else if(b.dataset.badge!==undefined)toggleBadge();
  else if(b.dataset.openAdd!==undefined)openAdd();
  else if(b.dataset.closeSheet!==undefined)sheet.close();
  else if(b.dataset.mv!==undefined)openMove(b.dataset.mv);
  else if(b.dataset.edit!==undefined)openEditor(b.dataset.edit);
  else if(b.dataset.etab!==undefined&&b.dataset.view){editTab=b.dataset.etab;setView("edit")}
  else if(b.dataset.view)setView(b.dataset.view);
  else if(b.dataset.etab!==undefined){editTab=b.dataset.etab;render()}
  else if(b.dataset.eday!==undefined){editDay=Number(b.dataset.eday);render()}
  else if(b.dataset.reset!==undefined)saveConfig(null,"Original plan restored");
  else if(b.dataset.del!==undefined)deleteWithUndo(b.dataset.del);
  else if(b.dataset.day!==undefined){selDay=Number(b.dataset.day);render()}
  else if(b.dataset.wk!==undefined){weekOff=b.dataset.wk==="0"?0:weekOff+Number(b.dataset.wk);selDay=null;render()}
  else if(b.dataset.mo!==undefined){monthOff=b.dataset.mo==="0"?0:monthOff+Number(b.dataset.mo);render()}
});
// Keyboard: N for a new to-do, 1-5 to switch views (not while typing).
document.addEventListener("keydown",e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||anyOpen()||mode==="signedout")return;
  if(e.target.closest("input,textarea,select,[contenteditable]"))return;
  if(e.key==="n"||e.key==="N"){e.preventDefault();openAdd()}
  else if(/^[1-5]$/.test(e.key))setView(VIEWS[Number(e.key)-1]);
});

const h=(location.hash||"").slice(1);if(VIEWS.includes(h))view=h;
window.addEventListener("hashchange",()=>{const v=location.hash.slice(1);if(VIEWS.includes(v)&&v!==view)setView(v)});
// Home-screen shortcut "New to-do" opens with ?add=1.
const wantsAdd=new URLSearchParams(location.search).has("add");
if(wantsAdd){try{history.replaceState(null,"",location.pathname+location.hash)}catch(_){}}
let lastDay=iso(logicalToday());
setInterval(()=>{
  const d=iso(logicalToday());if(d!==lastDay){lastDay=d;selDay=null}
  if(!anyOpen()&&!document.getElementById("view").contains(document.activeElement))render();
},60000);
setStatus();render();init().then(()=>{if(wantsAdd)openAdd()});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{});
