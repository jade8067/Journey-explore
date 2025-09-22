# Journey-explore
// full-demo.js
// ------------------ SERVER (Express backend) ------------------
import express from "express";
import cors from "cors";
import { randomUUID, createHash } from "crypto";

const app = express();
app.use(cors());
app.use(express.json());

// ------- In-memory stores -------
const TOKENS = new Map(); // token -> { id, nickname, avatarSeed }
const USERS_BY_ID = new Map(); // id -> { id, nickname, avatarSeed }
const TASKS = {
  Japan: [
    { id:"jp1", kind:"daily", title:"新宿歌舞伎町自拍", where:"東京 新宿", xp:50, progress:0, tag:"Tokyo" },
    { id:"jp2", kind:"weekly", title:"京都抹茶點心打卡", where:"京都 祇園", xp:120, progress:0, tag:"Kyoto" },
  ],
  France: [{ id:"fr1", kind:"daily", title:"埃菲爾鐵塔日落照", where:"巴黎 7區", xp:60, progress:0, tag:"Paris" }],
  USA:    [{ id:"us1", kind:"daily", title:"中央公園晨跑", where:"紐約", xp:40, progress:0, tag:"New York" }],
  Greece: [{ id:"gr1", kind:"daily", title:"藍白屋頂取景", where:"聖托里尼", xp:55, progress:0, tag:"Santorini" }],
  Taiwan: [{ id:"tw1", kind:"daily", title:"象山夜景自拍", where:"台北", xp:45, progress:0, tag:"Taipei" }],
};

const GEOFENCES = [
  { id:"f1", name:"Kabukicho Gate", center:{lat:35.6940,lng:139.7020}, radius:250, tag:"Tokyo" },
  { id:"f2", name:"Harajuku Art",   center:{lat:35.6703,lng:139.7020}, radius:300, tag:"Tokyo" },
];

const VISITS = []; // {id, user_id, title, lat, lng, country, city, date (ISO)}

// ------- Helpers -------
const toRad = (x)=> x*Math.PI/180;
const haversine = (a,b)=>{
  const R=6371000;
  const dLat=toRad(b.lat-a.lat), dLon=toRad(b.lng-a.lng);
  const lat1=toRad(a.lat), lat2=toRad(b.lat);
  const h=Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
};
const auth = (req,res,next)=>{
  const h = req.headers.authorization||"";
  const token = h.startsWith("Bearer ")? h.slice(7): null;
  if(!token || !TOKENS.has(token)) return res.status(401).json({error:"unauthorized"});
  req.user = TOKENS.get(token);
  next();
};
const hashInt = (s) => {
  const h = createHash("md5").update(String(s)).digest();
  return (h[0] + h[1]*256 + h[2]*65536) % 1000; // 0-999
};
const todayYMD = () => {
  const d = new Date();
  return d.toISOString().slice(0,10);
};
const ymd = (iso) => new Date(iso).toISOString().slice(0,10);

// XP model: base + bonuses
const visitXP = (v, userVisitsByCity) => {
  let xp = 40; // base
  if (v.title?.includes("探索") || v.title?.includes("附近")) xp += 10;
  const prevInCity = userVisitsByCity.get(v.city) || 0;
  if (prevInCity === 0) xp += 25; // first time in city bonus
  return xp;
};

// Compute stats for a user
const computeUserStats = (userId) => {
  const user = USERS_BY_ID.get(userId);
  if (!user) return null;
  const myVisits = VISITS.filter(v => v.user_id === userId).sort((a,b)=> Date.parse(b.date) - Date.parse(a.date));

  // XP
  const byCity = new Map();
  let xp = 0;
  for (const v of myVisits) {
    const c = byCity.get(v.city) || 0;
    xp += visitXP(v, byCity);
    byCity.set(v.city, c + 1);
  }

  // Streak (count consecutive days up to today)
  const setDays = new Set(myVisits.map(v => ymd(v.date)));
  let streak = 0;
  let cursor = new Date();
  for (;;) {
    const key = cursor.toISOString().slice(0,10);
    if (setDays.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return {
    id: user.id,
    nickname: user.nickname,
    avatarSeed: user.avatarSeed ?? hashInt(user.id),
    xp,
    streak,
    visits: myVisits.length,
  };
};

// List all known users
const listUsers = () => Array.from(USERS_BY_ID.values());

// ------- Auth -------
app.post("/auth/login-anon", (req,res)=>{
  const { nickname } = req.body || {};
  const token = randomUUID();
  const user = {
    id: randomUUID(),
    nickname: nickname || "Traveler",
    avatarSeed: hashInt(nickname || Math.random())
  };
  TOKENS.set(token, user);
  USERS_BY_ID.set(user.id, user);
  res.json({ token, user });
});

// ------- Tasks -------
app.get("/tasks/nearby", (req,res)=>{
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);
  if(Number.isNaN(lat) || Number.isNaN(lng)) return res.status(400).json({error:"bad coords"});

  const here = { lat, lng };
  const sorted = [...GEOFENCES].sort((a,b)=> haversine(here,a.center) - haversine(here,b.center));
  const closest = sorted.slice(0,2);

  const tasks = closest.map(f=>({
    id:`near_${f.id}_${Date.now()}`,
    kind:"daily",
    title:`探索：${f.name}`,
    where:f.tag || "",
    xp: 30 + Math.floor(Math.random()*40),
    progress: 0,
    tag: f.tag || ""
  }));
  res.json({ tasks });
});

app.get("/tasks/by-country", (req,res)=>{
  const country = (req.query.country || "").toString();
  const kind = (req.query.kind || "").toString();
  let list = TASKS[country] || [];
  if (kind) list = list.filter(t => t.kind === kind);
  res.json({ tasks: list });
});

// ------- Upload (Signed URL demo) -------
app.post("/upload/signed-url", auth, (req,res)=>{
  const { filename, contentType } = req.body || {};
  res.json({
    url: `https://httpbin.org/anything/upload/${encodeURIComponent(filename||"file")}`,
    method: "PUT",
    headers: { "Content-Type": contentType || "application/octet-stream" }
  });
});

// ------- Social (DYNAMIC) -------
// Leaderboard sorted by XP; falls back to seeds if no activity yet
app.get("/leaderboard", (req,res)=>{
  const users = listUsers();
  let data = users
    .map(u => computeUserStats(u.id))
    .filter(Boolean);

  if (data.length === 0) {
    // seed if empty
    data = [
      {id:"p1", nickname:"Traveler_481", xp:2200, streak:26, avatarSeed:11},
      {id:"p2", nickname:"Nomad_Mint",  xp:1980, streak:21, avatarSeed:12},
      {id:"p3", nickname:"Sky_Walker",  xp:1500, streak:14, avatarSeed:13},
      {id:"p4", nickname:"Mochi_Map",   xp:1330, streak:12, avatarSeed:14},
    ];
  } else {
    data.sort((a,b)=> b.xp - a.xp || b.streak - a.streak);
  }
  res.json({ leaderboard: data });
});

// Friends = top 4 other users by recency of visits (or seeds if none)
app.get("/friends", auth, (req,res)=>{
  const me = req.user;
  const users = listUsers().filter(u => u.id !== me.id);

  let picks = users
    .map(u => {
      const st = computeUserStats(u.id) || { xp:0, streak:0, visits:0 };
      const last = VISITS.filter(v=>v.user_id===u.id).sort((a,b)=> Date.parse(b.date)-Date.parse(a.date))[0];
      return {
        id: u.id,
        nickname: u.nickname,
        avatarSeed: u.avatarSeed,
        xp: st.xp,
        streak: st.streak,
        lastAt: last ? Date.parse(last.date) : 0
      };
    })
    .sort((a,b)=> b.lastAt - a.lastAt)
    .slice(0,4);

  if (picks.length === 0) {
    picks = [
      {id:"f1", nickname:"Citrus_Sea", avatarSeed:21, xp:880, streak:6},
      {id:"f2", nickname:"PandaTrail", avatarSeed:22, xp:1010, streak:9},
      {id:"f3", nickname:"MapMuse",    avatarSeed:23, xp:760, streak:5},
      {id:"f4", nickname:"ZenRoute",   avatarSeed:24, xp:540, streak:3},
    ];
  }
  res.json({ friends: picks });
});

// ------- Visits -------
app.post("/visits", auth, (req,res)=>{
  const v = req.body || {};
  // normalize date
  const nowISO = new Date().toISOString();
  const date = v.date && !Number.isNaN(Date.parse(v.date)) ? v.date : nowISO;

  const item = {
    id: randomUUID(),
    user_id: req.user.id,
    title: v.title || "Visit",
    lat: Number.isFinite(v.lat) ? v.lat : 0,
    lng: Number.isFinite(v.lng) ? v.lng : 0,
    country: v.country || "",
    city: v.city || "",
    date
  };
  VISITS.push(item);
  res.json({ ok:true, visit:item });
});
app.get("/visits", auth, (req,res)=>{
  const mine = VISITS
    .filter(v=> v.user_id === req.user.id)
    .sort((a,b)=> Date.parse(b.date) - Date.parse(a.date));
  res.json({ visits: mine });
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, ()=> console.log(`API listening on http://localhost:${PORT}`));

// ------------------ CLIENT (apiClient + fallback + proxy) ------------------
const API_BASE = process.env?.NEXT_PUBLIC_API_BASE || "http://localhost:8787";

const rid = () => Math.random().toString(36).slice(2, 9);

const apiClient = {
  token: typeof window!=="undefined" ? localStorage.getItem("ju_token") : null,

  _headers(){ const h={"Content-Type":"application/json"}; if(this.token) h["Authorization"]=`Bearer ${this.token}`; return h; },
  async _get(p){ const r=await fetch(`${API_BASE}${p}`,{headers:this._headers()}); if(!r.ok) throw new Error(String(r.status)); return r.json(); },
  async _post(p,b){ const r=await fetch(`${API_BASE}${p}`,{method:"POST",headers:this._headers(),body:JSON.stringify(b)}); if(!r.ok) throw new Error(String(r.status)); return r.json(); },

  async loginAnon(nickname){
    try{
      const d=await this._post("/auth/login-anon",{nickname});
      this.token=d.token; localStorage.setItem("ju_token", d.token); return {ok:true,user:d.user};
    } catch{
      return {ok:true,user:{id:rid(), nickname}, fallback:true};
    }
  },
  async tasksNearby(lat,lng){
    try{ const d=await this._get(`/tasks/nearby?lat=${lat}&lng=${lng}`); return d.tasks || []; }
    catch{
      return [{ id:"near_1", kind:"daily", title:"附近：Kabukicho Gate", where:"新宿", xp:40, progress:0, tag:"Tokyo" }];
    }
  },
  async tasksByCountry(country){
    try{ const d=await this._get(`/tasks/by-country?country=${encodeURIComponent(country)}`); return d.tasks || []; }
    catch{ return TASKS[country]||[]; }
  },
  async getSignedUrl(filename, contentType){
    try{
      const d=await this._post("/upload/signed-url",{filename,contentType});
      return { ...d, headers: d.headers || { "Content-Type": contentType } };
    } catch{ return null; }
  },
  async leaderboard(){
    try{ const d=await this._get("/leaderboard"); return d.leaderboard || []; }
    catch{ return []; }
  },
  async friends(){
    try{ const d=await this._get("/friends"); return d.friends || []; }
    catch{ return []; }
  },
  async addVisit(v){
    try{ await this._post("/visits", v); } catch{}
  },
};

// ------- Local Fallbacks (demo) -------
const apiFallback = {
  async tasksNearby(){ return [{ id:"local1", kind:"daily", title:"本地任務：測試點", where:"測試市", xp:20, progress:0, tag:"Local" }]; },
  async leaderboard(){ return [{id:"l1", nickname:"LocalHero", xp:999, streak:1}]; },
  async friends(){ return [{id:"f1", nickname:"LocalFriend", xp:100, streak:2}]; },
};

// ------- Final API with Proxy -------
export const api = new Proxy(apiClient, {
  get(target, prop){
    const tfn = target[prop];
    const ffn = apiFallback[prop];
    if (typeof tfn === 'function'){
      return async (...args)=>{
        try{
          const val = await tfn.apply(target, args);
          if(val!==null && val!==undefined) return val;
          if(typeof ffn==='function') return await ffn.apply(apiFallback, args);
          return val;
        }catch(err){
          console.warn(`apiClient.${String(prop)} failed, using fallback`);
          if(typeof ffn==='function') return await ffn.apply(apiFallback, args);
          throw err;
        }
      };
    }
    return tfn ?? ffn;
  }
});
