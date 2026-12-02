/* RoadTo900Toeic — ứng dụng học tiếng Anh (chạy hoàn toàn trên trình duyệt, miễn phí) */
{
const APP_URL = "https://tranchinh99.github.io/Chinhbale/";
const NTFY_TOPIC = "rt900-7q4m2x-k9vd";   // kênh nhận từ vựng trên app ntfy (xem notify-config.json)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LEVELS = {1:"Mất gốc",2:"Sơ cấp",3:"TOEIC 450–650",4:"TOEIC 650–900+"};
const dayStr = (d = new Date()) => d.toLocaleDateString("en-CA");
const today = () => dayStr();
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayStr(d); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const view = $("#view");
// Xáo trộn thứ tự đáp án, trả về [đáp án mới, vị trí đáp án đúng mới]
const mixOpts = (opts, ans) => { const order = shuffle(opts.map((_, k) => k)); return [order.map(k => opts[k]), order.indexOf(ans)]; };

/* ---------------- Lưu tiến độ ---------------- */
const KEY = "rt900";
const DEF = {name:"",level:0,xp:0,streak:0,best:0,lastDay:"",wordsPerDay:10,rate:0.9,sound:true,
  words:{},grammar:{},listen:{},dict:{},speak:{},write:{},books:{},badges:[],hist:{},daily:{date:"",list:[]},
  notif:{on:false,times:["07:30","12:00","20:30"],fired:{}},ai:{key:"",model:"gemini-2.5-flash"},chat:[]};
const clone = o => JSON.parse(JSON.stringify(o));
function load(){ try { const s = JSON.parse(localStorage.getItem(KEY) || "{}"); return Object.assign(clone(DEF), s); } catch(e){ return clone(DEF); } }
let S = load();
function save(){ S.updated = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
try { navigator.storage?.persist?.(); } catch(e){}

/* ---------------- Từ vựng ---------------- */
let TOPICS = [], WORDS = {}, WLIST = [];
async function loadVocab(){
  const files = ["data/vocab-basic.txt","data/vocab-toeic-a.txt","data/vocab-toeic-b.txt","data/vocab-3000.txt","data/vocab-part7.txt"];
  const texts = await Promise.all(files.map(f => fetch(f).then(r => r.text())));
  let cur = null;
  for (const t of texts) for (const raw of t.split("\n")) {
    const line = raw.trim(); if (!line) continue;
    if (line[0] === "#") { const [id, lv, vn, en] = line.slice(1).split("|"); cur = {id, level:+lv, vn, en, words:[]}; TOPICS.push(cur); continue; }
    const [w, ipa, pos, vn, ex, exvn] = line.split("|");
    const o = {id: cur.id + "_" + cur.words.length, w, ipa, pos, vn, ex, exvn: exvn || "", topic: cur.id, level: cur.level};
    cur.words.push(o); WORDS[o.id] = o; WLIST.push(o);
  }
}
const INTERVALS = [0,1,3,7,14,30,60];
const learned = () => Object.values(S.words).filter(x => x.b >= 1).length;
const dueList = () => Object.entries(S.words).filter(([id,x]) => WORDS[id] && x.d <= today()).map(([id]) => WORDS[id]);
function grade(id, good){
  const x = S.words[id] || {b:0,d:today(),n:0};
  x.n++; x.b = good ? Math.min(x.b + 1, 6) : 1; x.d = addDays(good ? INTERVALS[x.b] : 0);
  S.words[id] = x; save();
}
function findWord(q){
  q = q.toLowerCase().trim().replace(/[^a-z' -]/g,"");
  return WLIST.find(o => o.w.toLowerCase() === q) || WLIST.find(o => q.length > 3 && o.w.toLowerCase().startsWith(q.replace(/(ed|ing|es|s)$/,"")));
}
function dailyWords(){
  if (S.daily.date !== today() || S.daily.n !== S.wordsPerDay) {
    const lvl = S.level || 1;
    const pool = WLIST.filter(o => !S.words[o.id]).sort((a, b) => ((a.level < lvl) - (b.level < lvl)) || (a.level - b.level));
    S.daily = {date: today(), n: S.wordsPerDay, list: pool.slice(0, S.wordsPerDay).map(o => o.id)};
    save();
  }
  return S.daily.list.map(id => WORDS[id]).filter(Boolean);
}

/* ---------------- Ngân hàng câu Tatoeba (Anh – Việt, giọng người thật) ---------------- */
let BANK = null;
async function loadBank(){
  if (BANK) return BANK;
  const t = await fetch("data/sentences.txt").then(r => r.text()); const B = {1:[],2:[],3:[],4:[]}; let L = 1;
  for (const line of t.split("\n")) { if (!line) continue; if (line[0] === "#") { L = +line.slice(1); continue; }
    const [en, vn, id, aid, user, lic] = line.split("|"); B[L].push({en, vn, id, aid, user, lic}); }
  return BANK = B;
}
const pickBank = (lv, needAudio) => { const a = BANK[lv].filter(x => !needAudio || x.aid); return a[Math.floor(Math.random() * a.length)]; };
let curAudio = null;
function playReal(x, slow){
  return new Promise(res => {
    const tts = () => say(x.en, {rate: slow ? .65 : S.rate}).then(res);
    if (!x.aid) return tts();
    try { curAudio?.pause(); } catch(e){}
    const urls = [`https://tatoeba.org/audio/download/${encodeURIComponent(x.aid)}`, `https://audio.tatoeba.org/sentences/eng/${encodeURIComponent(x.id)}.mp3`];
    const tryUrl = k => { if (k >= urls.length) return tts();
      const a = curAudio = new Audio(urls[k]); a.playbackRate = slow ? .75 : 1;
      a.onended = () => res(); a.onerror = () => tryUrl(k + 1); a.play().catch(() => tryUrl(k + 1)); };
    tryUrl(0);
  });
}
const credit = x => `<div class="small muted" style="margin-top:6px">Câu: Tatoeba #${esc(x.id)} (CC BY 2.0 FR)${x.aid ? ` · Giọng đọc: ${esc(x.user)} (${esc(x.lic)})` : " · giọng máy"}</div>`;
async function examplesFor(w){
  await loadBank(); const re = new RegExp("\\b" + w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"); const out = [];
  for (const L of [1,2,3,4]) for (const x of BANK[L]) { if (re.test(x.en)) { out.push(x); if (out.length >= 6) return out; } }
  return out;
}
function showExamples(w){
  const pop = document.createElement("div"); pop.className = "modal"; pop.innerHTML = `<div class="card"><h2>Ví dụ với "${esc(w)}"</h2><div id="exl">Đang tìm...</div><button class="btn primary" style="margin-top:10px">Đóng</button></div>`;
  document.body.append(pop); const close = () => { pop.remove(); stopSay(); }; pop.querySelector("button").onclick = close; pop.onclick = e => { if (e.target === pop) close(); };
  examplesFor(w).then(list => { const el = pop.querySelector("#exl");
    el.innerHTML = list.length ? list.map((x,k) => `<div class="line"><div style="flex:1"><b>${esc(x.en)}</b><div class="vn">${esc(x.vn)}</div></div><button class="btn sm" data-px="${k}">${ico("play",14)}</button></div>`).join("") : "Chưa có ví dụ cho từ này.";
    el.querySelectorAll("[data-px]").forEach(b => b.onclick = () => playReal(list[+b.dataset.px])); });
}

/* ---------------- Âm thanh, rung, hiệu ứng thưởng ---------------- */
let actx;
function tone(freqs, dur = .12, type = "sine", gap = .09){
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * gap;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + .02);
    });
  } catch(e){}
}
const vib = p => { try { navigator.vibrate?.(p); } catch(e){} };
const fx = $("#fx"), ctx = fx.getContext("2d");
let parts = [], raf = 0;
function sizeFx(){ fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; }
addEventListener("resize", sizeFx); sizeFx();
function confetti(n = 80, big = false){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#ffc83d","#2f5bea","#45d39a","#ff7b72","#b07cff","#ffffff"];
  const W = fx.width, H = fx.height;
  for (let i = 0; i < n; i++) {
    const fromSides = big && i % 2;
    parts.push({x: fromSides ? (i % 4 < 2 ? 0 : W) : W/2, y: fromSides ? H*.7 : H*.35, vx:(Math.random()-.5)*(big?28:16)*devicePixelRatio + (fromSides ? (i%4<2?14:-14)*devicePixelRatio : 0),
      vy:(-Math.random()*(big?22:14)-4)*devicePixelRatio, g:.45*devicePixelRatio, s:(Math.random()*7+4)*devicePixelRatio, r:Math.random()*6, vr:(Math.random()-.5)*.4, c:colors[i%colors.length], life:big?150:90});
  }
  if (!raf) raf = requestAnimationFrame(step);
}
function step(){
  ctx.clearRect(0,0,fx.width,fx.height);
  parts = parts.filter(p => p.life-- > 0 && p.y < fx.height + 40);
  for (const p of parts) { p.vy += p.g; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6); ctx.restore(); }
  raf = parts.length ? requestAnimationFrame(step) : 0;
  if (!raf) ctx.clearRect(0,0,fx.width,fx.height);
}
let toastT;
function toast(html, ms = 1600){ const t = $("#toast"); t.innerHTML = html; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms); }
function reward(kind, msg){
  if (kind === "ok") { tone([660,880]); vib(25); confetti(26); }
  else if (kind === "bad") { tone([220,180],.18,"square",.12); vib([80,40,80]); const m = $("main"); m.classList.remove("shake"); void m.offsetWidth; m.classList.add("shake"); }
  else if (kind === "big") {
    tone([523,659,784,1047,1319],.22,"triangle",.11); vib([60,40,60,40,200]); confetti(160,true);
    const f = document.createElement("div"); f.className = "flashscreen"; document.body.append(f); setTimeout(() => f.remove(), 1000);
    if (msg) toast(msg, 2600);
  }
}

/* ---------------- XP, chuỗi ngày, cấp bậc, huy hiệu ---------------- */
const MILES = [[0,"Xuất phát"],[600,"300"],[2000,"450"],[4500,"650"],[8000,"800"],[12000,"900"]];
const rankOf = xp => MILES.reduce((r, m, i) => xp >= m[0] ? i : r, 0);
function addXP(n, why){
  const before = rankOf(S.xp);
  if (S.lastDay !== today()) { S.streak = S.lastDay === addDays(-1) ? S.streak + 1 : 1; S.lastDay = today(); S.best = Math.max(S.best, S.streak); }
  S.xp += n; S.hist[today()] = (S.hist[today()] || 0) + n; save();
  const after = rankOf(S.xp);
  if (after > before) setTimeout(() => reward("big", `Lên chặng mới!<small>Bạn đã đến cột mốc ${MILES[after][1]} trên đường tới 900</small>`), 500);
  else if (why) toast(`+${n} XP<small>${esc(why)}</small>`);
  checkBadges();
}
const BADGES = [
  ["w10","10 từ đầu tiên",()=>learned()>=10],["w100","100 từ",()=>learned()>=100],["w300","300 từ",()=>learned()>=300],["w700","700 từ – Vua từ vựng",()=>learned()>=700],
  ["s3","Chuỗi 3 ngày",()=>S.best>=3],["s7","Chuỗi 7 ngày",()=>S.best>=7],["s30","Chuỗi 30 ngày",()=>S.best>=30],
  ["g5","5 bài ngữ pháp",()=>Object.keys(S.grammar).length>=5],["gall","Trùm ngữ pháp",()=>Object.keys(S.grammar).length>=GRAMMAR.length],
  ["l5","Đôi tai vàng (5 bài nghe)",()=>Object.keys(S.listen).length>=5],["sp","Phát âm chuẩn (≥90%)",()=>Object.values(S.speak).some(v=>v>=90)],
  ["wr","Cây bút mới",()=>Object.values(S.write).some(v=>v.done)],["bk","Mọt sách",()=>Object.keys(S.books).length>=3],["x5k","5.000 XP",()=>S.xp>=5000]
];
function checkBadges(){
  for (const [id, name, ok] of BADGES) if (!S.badges.includes(id) && ok()) {
    S.badges.push(id); save();
    setTimeout(() => reward("big", `Huy hiệu mới!<small>${esc(name)}</small>`), 900);
  }
}

/* ---------------- Đọc & nghe giọng nói ---------------- */
let VOICES = [];
function loadVoices(){ try { const all = speechSynthesis.getVoices(); VOICES = all.filter(v => /^en[-_]US/i.test(v.lang)).concat(all.filter(v => /^en/i.test(v.lang) && !/^en[-_]US/i.test(v.lang))); } catch(e){} }
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function say(text, {voice = 0, rate = S.rate, pitch = 1} = {}){
  return new Promise(res => {
    if (!("speechSynthesis" in window)) return res();
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = rate;
      if (VOICES.length) u.voice = VOICES[voice % VOICES.length];
      u.pitch = VOICES.length > 1 ? pitch : (voice % 2 ? .8 : 1.15);
      u.onend = u.onerror = () => res(); speechSynthesis.speak(u);
    } catch(e){ res(); }
  });
}
const stopSay = () => { try { speechSynthesis.cancel(); } catch(e){} try { curAudio?.pause(); } catch(e){} };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function hear(){
  return new Promise((res, rej) => {
    if (!SR) return rej("unsupported");
    const r = new SR(); r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 1; let got = "";
    r.onresult = e => { got = [...e.results].map(x => x[0].transcript).join(" "); };
    r.onerror = e => rej(e.error); r.onend = () => res(got); r.start();
  });
}
const norm = s => s.toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]+/g," ").split(/\s+/).filter(Boolean);
function compare(target, said){
  const a = norm(target), b = norm(said), m = a.length, n = b.length;
  const L = Array.from({length:m+1}, () => new Array(n+1).fill(0));
  for (let i = m-1; i >= 0; i--) for (let j = n-1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i+1][j+1] + 1 : Math.max(L[i+1][j], L[i][j+1]);
  const hit = new Array(m).fill(false); let i = 0, j = 0;
  while (i < m && j < n) { if (a[i] === b[j]) { hit[i] = true; i++; j++; } else if (L[i+1][j] >= L[i][j+1]) i++; else j++; }
  const score = m ? Math.round(L[0][0] / Math.max(m, n * .9) * 100) : 0;
  const words = target.split(/\s+/); let k = 0;
  const html = words.map(w => { const isWord = norm(w).length > 0; const ok = isWord ? hit[k++] : true; return `<span class="${ok ? "ok" : "miss"}">${esc(w)}</span>`; }).join(" ");
  return {score: Math.min(100, score), html};
}
const srWarn = `<div class="card small">Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy mở web bằng <b>Chrome</b> (Android, máy tính) hoặc <b>Safari</b> (iPhone) và cho phép dùng micro.</div>`;

/* ---------------- Biểu tượng ---------------- */
const I = {
home:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',vocab:'<path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 9h8M8 13h6" stroke="var(--surface)" stroke-width="2"/>',
grammar:'<path d="M5 3h10l4 4v14H5z"/><path d="M8 11h8M8 15h8M8 7h4" stroke="var(--surface)" stroke-width="2"/>',listen:'<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="13" width="5" height="8" rx="2"/><rect x="16" y="13" width="5" height="8" rx="2"/>',
speak:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4" fill="none" stroke="currentColor" stroke-width="2"/>',write:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
books:'<path d="M3 5c3-1 6-1 9 1v15c-3-2-6-2-9-1zM21 5c-3-1-6-1-9 1v15c3-2 6-2 9-1z"/>',bot:'<rect x="4" y="7" width="16" height="12" rx="4"/><circle cx="9" cy="13" r="1.6" fill="var(--surface)"/><circle cx="15" cy="13" r="1.6" fill="var(--surface)"/><path d="M12 3v4" stroke="currentColor" stroke-width="2"/>',
settings:'<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3" stroke="currentColor" stroke-width="2.4"/>',
play:'<path d="M7 4l13 8-13 8z"/>',road:'<path d="M9 2h6l5 20H4z"/><path d="M12 5v3M12 11v3M12 17v3" stroke="var(--lane)" stroke-width="2"/>',toeic:'<path d="M4 3h16v18H4z"/><path d="M7 8l2 2 4-4M7 15h10" fill="none" stroke="var(--surface)" stroke-width="2"/>',mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4" fill="none" stroke="currentColor" stroke-width="2"/>'};
const ico = (k, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true">${I[k]}</svg>`;
const NAV = [["home","Trang chủ",""],["roadmap","Lộ trình","more"],["vocab","Từ vựng",""],["grammar","Ngữ pháp",""],["listen","Nghe",""],["speak","Nói",""],["toeic","Luyện đề TOEIC","more"],["write","Viết","more"],["books","Sách song ngữ","more"],["bot","Trợ lý",""],["settings","Cài đặt","more"]];
function renderNav(cur){
  $("#nav").innerHTML = `<div class="brand">RoadTo<span>900</span>Toeic</div>` + NAV.map(([k,t,c]) => `<a href="#/${k}" class="${c} ${cur===k?"on":""}">${ico(k,22)}<span>${t}</span></a>`).join("");
}
const speakBtn = (text, label = "") => `<button class="btn sm" data-say="${esc(text)}" title="Nghe">${ico("play",14)}${label}</button>`;
document.addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) { e.stopPropagation(); stopSay(); say(b.dataset.say, {rate: +(b.dataset.rate || S.rate)}); } });

/* ---------------- Trang chủ ---------------- */
function roadSVG(){
  const W = 1000, H = 96, pad = 40, r = rankOf(S.xp);
  const nx = MILES[r+1] ? (S.xp - MILES[r][0]) / (MILES[r+1][0] - MILES[r][0]) : 0;
  const pos = (r + Math.min(nx,1)) / (MILES.length - 1);
  const x = i => pad + i * (W - 2*pad) / (MILES.length - 1), cx = pad + pos * (W - 2*pad);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Chặng đường tới TOEIC 900">
  <rect x="0" y="30" width="${W}" height="34" fill="#2c3d70"/><line x1="0" y1="47" x2="${W}" y2="47" stroke="#ffc83d" stroke-width="3" stroke-dasharray="22 16"/>
  <rect x="0" y="30" width="${cx}" height="34" fill="#36508f"/>
  ${MILES.map((m,i)=>`<rect x="${x(i)-2}" y="12" width="4" height="22" fill="${i<=r?"#ffc83d":"#6b7aa8"}"/><rect x="${x(i)}" y="12" width="16" height="10" fill="${i<=r?"#ffc83d":"#6b7aa8"}"/>`).join("")}
  </svg><svg viewBox="0 0 40 30" width="40" height="30" style="position:absolute;left:calc(${cx/10}% - 20px);top:30px" aria-hidden="true"><rect y="8" width="40" height="16" rx="6" fill="#ff7b72"/><rect x="8" y="0" width="22" height="12" rx="4" fill="#ff7b72"/><rect x="12" y="3" width="7" height="6" rx="1" fill="#cfe0ff"/><rect x="21" y="3" width="6" height="6" rx="1" fill="#cfe0ff"/><circle cx="10" cy="24" r="5" fill="#141b2d"/><circle cx="30" cy="24" r="5" fill="#141b2d"/></svg><div style="display:flex;justify-content:space-between;font-size:12px;color:#c9d2ef;margin-top:-6px">${MILES.map(m=>`<span>${m[1]}</span>`).join("")}</div>`;
}
function home(){
  const due = dueList().length, dw = dailyWords(), r = rankOf(S.xp);
  const nextG = GRAMMAR.find(g => g.level >= (S.level||1) && !S.grammar[g.id]) || GRAMMAR.find(g => !S.grammar[g.id]);
  const nextD = DIALOGUES.find(d => d.level >= (S.level||1) && !S.listen[d.id]) || DIALOGUES[0];
  const nextB = BOOKS.find(b => b.level >= (S.level||1) && !S.books[b.id]) || BOOKS[0];
  const days = [...Array(7)].map((_,i) => addDays(i-6)), mx = Math.max(30, ...days.map(d => S.hist[d] || 0));
  const doneToday = dw.filter(o => S.words[o.id]).length;
  view.innerHTML = `
  <section class="hero">
    <h1>Chào ${esc(S.name || "bạn")}! Tiếp tục hành trình nhé.</h1>
    <div class="muted">Trình độ: ${LEVELS[S.level||1]} · Chặng hiện tại: ${MILES[r][1]}${MILES[r+1] ? ` · còn ${MILES[r+1][0]-S.xp} XP tới chặng ${MILES[r+1][1]}` : " · Bạn đã về đích!"}</div>
    <div class="road">${roadSVG()}</div>
    <div class="stats">
      <div class="stat"><b>${S.streak}</b><span>ngày liên tiếp</span></div>
      <div class="stat"><b>${S.xp}</b><span>điểm kinh nghiệm (XP)</span></div>
      <div class="stat"><b>${learned()}</b><span>từ đã học</span></div>
      <div class="stat"><b>${due}</b><span>từ cần ôn hôm nay</span></div>
    </div>
  </section>
  ${(() => { const all = ROADMAP.flatMap(r => r.steps), done = all.filter(x => S.road?.[x.id]).length, cur = ROADMAP.find(r => r.steps.some(x => !S.road?.[x.id])) || ROADMAP[ROADMAP.length-1];
    return `<a class="card tile" href="#/roadmap" style="margin-top:16px;display:block"><h3>Lộ trình của bạn: ${esc(cur.stage)}</h3><div class="sub">Hoàn thành ${done}/${all.length} bước · ${esc(cur.goal)}</div><div class="bar"><i style="width:${done/all.length*100}%"></i></div></a>`; })()}
  <h2 style="margin-top:22px">Nhiệm vụ hôm nay</h2>
  <div class="grid">
    <a class="card tile" href="#/daily"><h3>Học ${dw.length} từ mới</h3><div class="sub">Đã học ${doneToday}/${dw.length} · đổi số lượng trong Cài đặt</div><div class="bar"><i style="width:${dw.length?doneToday/dw.length*100:0}%"></i></div></a>
    <a class="card tile" href="#/review"><h3>Ôn ${due} từ đến hạn</h3><div class="sub">Ôn đúng lúc sắp quên – nhớ lâu gấp nhiều lần</div></a>
    ${nextG ? `<a class="card tile" href="#/grammar/${nextG.id}"><h3>Ngữ pháp</h3><div class="sub">${esc(nextG.title)}</div></a>` : ""}
    <a class="card tile" href="#/listen/${nextD.id}"><h3>Nghe hội thoại</h3><div class="sub">${esc(nextD.title)}</div></a>
    <a class="card tile" href="#/speak"><h3>Shadowing 5 câu</h3><div class="sub">Nghe – nói theo – máy chấm điểm</div></a>
    <a class="card tile" href="#/toeic"><h3>Luyện đề TOEIC</h3><div class="sub">Part 2 · 5 · 6 · 7 – làm 10 câu mỗi ngày</div></a>
    <a class="card tile" href="#/books/${nextB.id}"><h3>Đọc truyện song ngữ</h3><div class="sub">${esc(nextB.title)}</div></a>
  </div>
  <div class="grid2" style="margin-top:18px">
    <div class="card"><h3>7 ngày qua</h3>
      <div style="display:flex;align-items:flex-end;gap:8px;height:110px;margin-top:8px">${days.map(d => `<div style="flex:1;text-align:center;font-size:12px" class="muted"><div title="${S.hist[d]||0} XP" style="height:${Math.max(3,(S.hist[d]||0)/mx*80)}px;background:${d===today()?"var(--lane)":"var(--accent)"};border-radius:6px 6px 2px 2px"></div>${d.slice(8)}</div>`).join("")}</div></div>
    <div class="card"><h3>Huy hiệu</h3>${BADGES.map(([id,n]) => `<span class="badge ${S.badges.includes(id)?"":"lock"}">${S.badges.includes(id)?"★":"☆"} ${esc(n)}</span>`).join("")}</div>
  </div>
  <h2 style="margin-top:22px">Tất cả phần học</h2>
  <div class="grid">${NAV.slice(1).map(([k,t]) => `<a class="card tile row" href="#/${k}">${ico(k,26)}<b>${t}</b></a>`).join("")}</div>`;
}

/* ---------------- Học thẻ & kiểm tra từ vựng ---------------- */
function flashSession(list, title, back){
  let i = 0, known = 0;
  const show = () => {
    if (i >= list.length) {
      addXP(list.length * 2, "Hoàn thành thẻ từ");
      reward("big", `Xong ${list.length} thẻ!<small>Nhớ ${known}/${list.length} từ</small>`);
      view.innerHTML = `<h1>${esc(title)}</h1><div class="card"><p>Bạn đã nhớ <b>${known}/${list.length}</b> từ. Làm bài kiểm tra để khắc sâu nhé!</p>
      <div class="row"><button class="btn primary" id="toQuiz">Làm bài kiểm tra</button><a class="btn" href="${back}">Quay lại</a></div></div>`;
      $("#toQuiz").onclick = () => quizSession(list, title, back); return;
    }
    const o = list[i];
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="${back}">← Quay lại</a><span class="chip">Thẻ ${i+1}/${list.length}</span></div>
    <div class="flash" id="fc"><div class="inner">
      <div class="face"><div class="word">${esc(o.w)}</div><div class="ipa">${esc(o.ipa)} · ${esc(o.pos)}</div><p class="muted small">Chạm để xem nghĩa</p></div>
      <div class="face back"><div class="word" style="font-size:28px">${esc(o.vn)}</div><p><b>${esc(o.ex)}</b></p>${o.exvn?`<p class="vn">${esc(o.exvn)}</p>`:""}</div>
    </div></div>
    <div class="row" style="justify-content:center;margin-top:16px">${speakBtn(o.w," Nghe từ")}${speakBtn(o.ex," Nghe câu")}</div>
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn bad" id="no">Chưa nhớ</button><button class="btn ok" id="yes">Đã nhớ</button></div>`;
    $("#fc").onclick = () => $("#fc").classList.toggle("flip");
    say(o.w);
    $("#yes").onclick = () => { grade(o.id, true); known++; tone([700]); vib(15); i++; show(); };
    $("#no").onclick = () => { grade(o.id, false); i++; show(); };
  };
  show();
}
function quizSession(list, title, back){
  const qs = shuffle(list).map(o => {
    const type = (S.level||1) >= 2 ? ["en","vn","ear","spell"][Math.floor(Math.random()*4)] : ["en","vn","ear"][Math.floor(Math.random()*3)];
    const others = shuffle(WLIST.filter(x => x.id !== o.id && x.level === o.level)).slice(0,3);
    return {o, type, opts: shuffle([o, ...others])};
  });
  let i = 0, right = 0;
  const show = () => {
    if (i >= qs.length) {
      const pct = Math.round(right / qs.length * 100); addXP(right * 3, "Kiểm tra từ vựng");
      if (pct >= 80) reward("big", `${pct}% chính xác!<small>Tuyệt vời, tiếp tục nhé</small>`);
      view.innerHTML = `<h1>Kết quả: ${right}/${qs.length}</h1><div class="card"><div class="score">${pct}%</div><div class="row" style="justify-content:center"><button class="btn primary" id="again">Làm lại</button><a class="btn" href="${back}">Quay lại</a></div></div>`;
      $("#again").onclick = () => quizSession(list, title, back); return;
    }
    const {o, type, opts} = qs[i];
    const q = type === "en" ? `<div class="word" style="font-size:32px;font-weight:800">${esc(o.w)}</div><p class="muted">Nghĩa của từ này là gì?</p>`
      : type === "vn" ? `<div style="font-size:26px;font-weight:700">${esc(o.vn)}</div><p class="muted">Từ tiếng Anh nào có nghĩa này?</p>`
      : type === "ear" ? `<button class="btn yellow" id="replay">${ico("play")} Nghe lại</button><p class="muted">Bạn vừa nghe từ nào?</p>`
      : `<div style="font-size:26px;font-weight:700">${esc(o.vn)}</div><p class="muted">Gõ từ tiếng Anh (${esc(o.ipa)})</p>`;
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="${back}">← Thoát</a><span class="chip">Câu ${i+1}/${qs.length} · Đúng ${right}</span></div>
    <div class="card" style="max-width:620px;margin:0 auto">${q}<div id="ans">${type === "spell"
      ? `<input type="text" id="sp" autocomplete="off" autocapitalize="off" placeholder="Gõ từ..."><div class="row" style="margin-top:10px"><button class="btn primary" id="chk">Kiểm tra</button></div>`
      : opts.map((x,k) => `<button class="opt" data-k="${k}">${esc(type === "en" ? x.vn : x.w)}</button>`).join("")}</div><div id="ex"></div></div>`;
    if (type === "ear") { say(o.w); $("#replay").onclick = () => say(o.w); }
    const done = ok => {
      if (ok) { right++; reward("ok"); grade(o.id, true); } else { reward("bad"); grade(o.id, false); }
      $("#ex").innerHTML = `<div class="explain">${ok ? "Chính xác!" : "Chưa đúng."} <b>${esc(o.w)}</b> ${esc(o.ipa)} = ${esc(o.vn)}<br><i>${esc(o.ex)}</i></div><div class="row" style="margin-top:10px"><button class="btn primary" id="nx">Tiếp →</button></div>`;
      say(o.w); $("#nx").onclick = () => { i++; show(); }; $("#nx").focus();
    };
    if (type === "spell") {
      const chk = () => { const v = $("#sp").value.trim().toLowerCase(); $("#chk").disabled = true; done(v === o.w.toLowerCase()); };
      $("#chk").onclick = chk; $("#sp").onkeydown = e => { if (e.key === "Enter" && !$("#chk").disabled) chk(); }; $("#sp").focus();
    } else $$(".opt").forEach(b => b.onclick = () => {
      if ($("#nx")) return; const x = opts[+b.dataset.k], ok = x.id === o.id;
      b.classList.add(ok ? "right" : "wrong"); if (!ok) $$(".opt")[opts.indexOf(o)].classList.add("right"); done(ok);
    });
  };
  show();
}
function vocabPage(arg){
  if (arg) {
    const t = TOPICS.find(x => x.id === arg); if (!t) return go("vocab");
    const n = t.words.filter(o => S.words[o.id]?.b >= 1).length;
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="#/vocab">← Chủ đề</a><span class="chip">${LEVELS[t.level]}</span></div>
    <h1>${esc(t.vn)} <span class="muted" style="font-size:.6em">${esc(t.en)}</span></h1><p class="muted">Đã thuộc ${n}/${t.words.length} từ</p>
    <div class="row" style="margin-bottom:14px"><button class="btn primary" id="learn">Học bằng thẻ</button><button class="btn yellow" id="test">Kiểm tra</button></div>
    <div class="card">${t.words.map(o => `<div class="line"><div style="flex:1"><b>${esc(o.w)}</b> <span class="ipa">${esc(o.ipa)}</span> <span class="muted small">(${esc(o.pos)})</span> ${S.words[o.id]?.b>=1?'<span class="chip small" style="color:var(--ok)">đã thuộc</span>':""}<div>${esc(o.vn)}</div><div class="small muted"><i>${esc(o.ex)}</i>${o.exvn?" — "+esc(o.exvn):""}</div></div><div class="row" style="flex-wrap:nowrap">${speakBtn(o.w)}<button class="btn sm" data-ex="${esc(o.w)}">Ví dụ</button></div></div>`).join("")}</div>`;
    $$("[data-ex]").forEach(b => b.onclick = () => showExamples(b.dataset.ex));
    $("#learn").onclick = () => flashSession(t.words, t.vn, "#/vocab/" + t.id);
    $("#test").onclick = () => quizSession(t.words, t.vn, "#/vocab/" + t.id);
    return;
  }
  const lv = +(sessionStorage.vlv || S.level || 1);
  view.innerHTML = `<h1>Từ vựng</h1><p class="muted">${WLIST.length} từ chia theo 4 cấp độ: từ giao tiếp cơ bản, 600 từ TOEIC theo 50 chủ đề, và 3000 từ thông dụng nhất. Bấm "Ví dụ" để xem câu thật có bản dịch.</p>
  <input type="text" id="q" placeholder="Tra từ: gõ tiếng Anh hoặc tiếng Việt..." style="margin-bottom:10px"><div id="qr"></div>
  <div class="tabs">${[1,2,3,4].map(l => `<button data-l="${l}" class="${l===lv?"on":""}">${LEVELS[l]}</button>`).join("")}</div>
  ${[["Chủ đề giao tiếp & 600 từ TOEIC", t => t.id[0] === "b" || t.id[0] === "t"], ["Từ thông dụng nhất (Oxford 3000, sắp theo độ phổ biến)", t => t.id[0] === "o"], ["Từ vựng TOEIC Part 7 (A → Z, từ tài liệu của bạn)", t => t.id[0] === "p"]].filter(([h, f]) => TOPICS.some(t => t.level === lv && f(t))).map(([h, f]) => `<h2 style="margin-top:14px">${h}</h2>
  <div class="grid">${TOPICS.filter(t => t.level === lv && f(t)).map(t => { const n = t.words.filter(o => S.words[o.id]?.b >= 1).length;
    return `<a class="card tile" href="#/vocab/${t.id}"><h3>${esc(t.vn)}</h3><div class="sub">${esc(t.en)} · ${n}/${t.words.length}</div><div class="bar"><i style="width:${n/t.words.length*100}%"></i></div></a>`; }).join("")}</div>`).join("")}`;
  $$(".tabs button").forEach(b => b.onclick = () => { sessionStorage.vlv = b.dataset.l; vocabPage(); });
  $("#q").oninput = e => { const q = e.target.value.trim().toLowerCase(); if (q.length < 2) return $("#qr").innerHTML = "";
    const r = WLIST.filter(o => o.w.toLowerCase().includes(q) || o.vn.toLowerCase().includes(q)).slice(0, 8);
    $("#qr").innerHTML = `<div class="card" style="margin-bottom:12px">${r.length ? r.map(o => `<div class="line"><div style="flex:1"><b>${esc(o.w)}</b> <span class="ipa">${esc(o.ipa)}</span> – ${esc(o.vn)}<div class="small muted">${esc(o.ex)}</div></div>${speakBtn(o.w)}</div>`).join("") : "Không thấy. Hãy hỏi Trợ lý!"}</div>`; };
}
function dailyPage(){
  const dw = dailyWords();
  view.innerHTML = `<h1>Từ mới hôm nay</h1><p class="muted">${dw.length} từ mỗi ngày (đổi trong <a href="#/settings">Cài đặt</a>). Muốn nhận từ trên điện thoại cả ngày? Xem mục "Thông báo" trong Cài đặt.</p>
  <div class="row" style="margin-bottom:14px"><button class="btn primary" id="learn">Học bằng thẻ</button><button class="btn yellow" id="test">Kiểm tra</button><button class="btn" id="all">${ico("play",14)} Nghe tất cả</button></div>
  <div class="card">${dw.map(o => `<div class="line"><div style="flex:1"><b>${esc(o.w)}</b> <span class="ipa">${esc(o.ipa)}</span> ${S.words[o.id]?'<span class="chip small" style="color:var(--ok)">đã học</span>':""}<div>${esc(o.vn)}</div><div class="small muted"><i>${esc(o.ex)}</i></div></div>${speakBtn(o.w)}</div>`).join("") || "Bạn đã học hết từ vựng! Hãy ôn tập."}</div>`;
  $("#learn").onclick = () => flashSession(dw, "Từ mới hôm nay", "#/daily");
  $("#test").onclick = () => quizSession(dw, "Từ mới hôm nay", "#/daily");
  $("#all").onclick = async () => { stopSay(); for (const o of dw) { await say(o.w); await new Promise(r => setTimeout(r, 600)); } };
}
function reviewPage(){
  const d = dueList();
  if (!d.length) { view.innerHTML = `<h1>Ôn tập</h1><div class="card"><p>Không có từ nào cần ôn hôm nay. Hãy học từ mới!</p><a class="btn primary" href="#/daily">Học từ mới</a></div>`; return; }
  quizSession(d.slice(0, 30), "Ôn tập", "#/home");
}

/* ---------------- Ngữ pháp ---------------- */
function mcQuiz(items, onEnd, holder){
  let i = 0, right = 0;
  const show = () => {
    if (i >= items.length) return onEnd(right, items.length);
    const [q, opts0, ans0, why] = items[i]; const [opts, ans] = mixOpts(opts0, ans0);
    holder.innerHTML = `<div class="card"><div class="chip">Câu ${i+1}/${items.length}</div><p style="font-size:18px;font-weight:600;margin-top:10px">${esc(q)}</p>
    ${opts.map((o,k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}<div id="mx"></div></div>`;
    $$(".opt", holder).forEach(b => b.onclick = () => {
      if ($("#mn", holder)) return; const k = +b.dataset.k, ok = k === ans;
      b.classList.add(ok ? "right" : "wrong"); $$(".opt", holder)[ans].classList.add("right");
      if (ok) { right++; reward("ok"); } else reward("bad");
      $("#mx", holder).innerHTML = `${why ? `<div class="explain">${ok ? "Đúng rồi! " : "Chưa đúng. "}${esc(why)}</div>` : ""}<div class="row" style="margin-top:10px"><button class="btn primary" id="mn">Tiếp →</button></div>`;
      $("#mn", holder).onclick = () => { i++; show(); };
    });
  };
  show();
}
function grammarPage(arg){
  if (arg) {
    const g = GRAMMAR.find(x => x.id === arg); if (!g) return go("grammar");
    const allQ = g.quiz.concat(window.GRAMMAR_EX?.[g.id] || []);
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="#/grammar">← Danh sách</a><span class="chip">${LEVELS[g.level]}</span></div>
    <h1>${esc(g.title)}</h1><div class="grid2"><div class="card"><div class="scroll">${g.theory}</div><div class="formula" style="margin-top:10px">${esc(g.formula)}</div></div>
    <div class="card"><h3>Ví dụ</h3>${g.examples.map(([e,v]) => `<div class="line"><div style="flex:1"><b>${esc(e)}</b><div class="vn">${esc(v)}</div></div>${speakBtn(e)}</div>`).join("")}
    ${window.GRAMMAR_REFS?.[g.id] ? `<p class="small"><b>Học thêm trong tài liệu của bạn:</b> ${esc(GRAMMAR_REFS[g.id])}</p>` : ""}
    <p class="small muted">Chưa hiểu? <a href="#/bot" data-ask="Giải thích thêm cho tôi về: ${esc(g.title)}, kèm 5 ví dụ đơn giản">Hỏi Trợ lý</a></p></div></div>
    <h2 style="margin-top:20px">Bài tập <span class="muted" style="font-size:.7em">(${allQ.length} câu)</span></h2>
    <div class="row" style="margin-bottom:10px"><button class="btn primary" id="q10">Làm 10 câu ngẫu nhiên</button><button class="btn" id="qall">Làm tất cả ${allQ.length} câu</button></div><div id="qz"></div>`;
    const start = list => mcQuiz(list, (r, n) => {
      const pct = Math.round(r / n * 100); S.grammar[g.id] = Math.max(S.grammar[g.id] || 0, pct); addXP(10 + r * 3, "Bài ngữ pháp");
      if (pct >= 80) reward("big", `${pct}% – Xuất sắc!<small>${esc(g.title)}</small>`);
      const nx = GRAMMAR[GRAMMAR.indexOf(g) + 1];
      $("#qz").innerHTML = `<div class="card"><div class="score">${r}/${n}</div><div class="row" style="justify-content:center"><button class="btn" id="re">Làm 10 câu khác</button>${nx ? `<a class="btn primary" href="#/grammar/${nx.id}">Bài tiếp: ${esc(nx.title)}</a>` : ""}</div></div>`;
      $("#re").onclick = () => start(shuffle(allQ).slice(0, 10));
    }, $("#qz"));
    $("#q10").onclick = () => start(shuffle(allQ).slice(0, 10));
    $("#qall").onclick = () => start(shuffle(allQ));
    start(shuffle(allQ).slice(0, 10));
    return;
  }
  view.innerHTML = `<h1>Ngữ pháp</h1><p class="muted">${GRAMMAR.length} bài từ cơ bản đến TOEIC, giải thích bằng tiếng Việt. Tham khảo thêm: "Cẩm nang ngữ pháp trọng điểm TOEIC", "English Grammar in Use".</p>
  ${[1,2,3,4].map(l => `<h2 style="margin-top:18px">${LEVELS[l]}</h2><div class="grid">${GRAMMAR.filter(g => g.level === l).map(g => `<a class="card tile" href="#/grammar/${g.id}"><h3>${esc(g.title)}</h3><div class="sub">${g.quiz.length + (window.GRAMMAR_EX?.[g.id]?.length || 0)} câu bài tập · ${S.grammar[g.id] != null ? `Điểm cao nhất: ${S.grammar[g.id]}%` : "Chưa học"}</div><div class="bar"><i style="width:${S.grammar[g.id]||0}%"></i></div></a>`).join("")}</div>`).join("")}`;
}

/* ---------------- Luyện nghe ---------------- */
let playing = false;
async function playDialogue(d, from = 0, only = -1){
  stopSay(); playing = true;
  for (let i = from; i < d.lines.length && playing; i++) {
    if (only >= 0 && i !== only) continue;
    $$(".line").forEach((el, k) => el.classList.toggle("playing", k === i));
    const [who, en] = d.lines[i];
    await say(en, {voice: who === "B" ? 1 : who === "N" ? 2 : 0, rate: S.rate, pitch: who === "B" ? .85 : 1.1});
    await new Promise(r => setTimeout(r, 250));
  }
  $$(".line").forEach(el => el.classList.remove("playing")); playing = false;
}
function listenPage(arg){
  if (arg) {
    const d = DIALOGUES.find(x => x.id === arg); if (!d) return go("listen");
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="#/listen">← Danh sách</a><span class="chip">${LEVELS[d.level]} · ${esc(d.topic)}</span></div>
    <h1>${esc(d.title)}</h1>
    <div class="card"><p class="small muted">Cách học: 1) Nghe cả bài, ẩn lời. 2) Trả lời câu hỏi. 3) Hiện lời, nghe từng câu. 4) Sang mục Nói để đóng vai.</p>
    <div class="row"><button class="btn primary" id="pl">${ico("play",16)} Phát cả bài</button><button class="btn" id="st">Dừng</button>
    <select id="rt" style="width:auto">${[[.7,"Chậm"],[.9,"Vừa"],[1,"Bình thường"]].map(([v,t]) => `<option value="${v}" ${S.rate==v?"selected":""}>${t}</option>`).join("")}</select>
    <button class="btn sm" id="hen">Ẩn/hiện lời Anh</button><button class="btn sm" id="hvn">Ẩn/hiện nghĩa</button></div>
    <div id="lines" class="hide-en hide-vn" style="margin-top:10px">${d.lines.map(([w,en,vn],k) => `<div class="line"><div class="who ${w}">${w}</div><div style="flex:1"><div class="en">${esc(en)}</div><div class="vn">${esc(vn)}</div></div><button class="btn sm" data-one="${k}">${ico("play",14)}</button></div>`).join("")}</div></div>
    <h2 style="margin-top:20px">Câu hỏi</h2><div id="qz"></div>
    <a class="btn yellow" style="margin-top:12px" href="#/speak/role-${d.id}">Đóng vai hội thoại này →</a>`;
    $("#pl").onclick = () => playDialogue(d); $("#st").onclick = () => { playing = false; stopSay(); };
    $("#rt").onchange = e => { S.rate = +e.target.value; save(); };
    $("#hen").onclick = () => $("#lines").classList.toggle("hide-en"); $("#hvn").onclick = () => $("#lines").classList.toggle("hide-vn");
    $$("[data-one]").forEach(b => b.onclick = () => playDialogue(d, 0, +b.dataset.one));
    mcQuiz(d.quiz.map(q => [q[0], q[1], q[2], ""]), (r, n) => {
      S.listen[d.id] = Math.max(S.listen[d.id] || 0, Math.round(r/n*100)); addXP(8 + r * 4, "Bài nghe");
      if (r === n) reward("big", "Nghe hiểu 100%!<small>Đôi tai đang tiến bộ</small>");
      $("#qz").innerHTML = `<div class="card"><div class="score">${r}/${n}</div><p class="muted" style="text-align:center">Bây giờ hãy hiện lời và nghe lại từng câu để học cách nói.</p></div>`;
      $("#lines").classList.remove("hide-en");
    }, $("#qz"));
    return;
  }
  const tab = sessionStorage.ltab || "dlg", lv = +(sessionStorage.llv || S.level || 1);
  view.innerHTML = `<h1>Luyện nghe</h1>
  <div class="tabs">${[["dlg","Hội thoại theo chủ đề"],["dict","Nghe chép chính tả"],["vid","Video, phim, hoạt hình"]].map(([k,t]) => `<button data-t="${k}" class="${tab===k?"on":""}">${t}</button>`).join("")}</div><div id="lb"></div>`;
  $$(".tabs button").forEach(b => b.onclick = () => { sessionStorage.ltab = b.dataset.t; listenPage(); });
  const lb = $("#lb");
  if (tab === "dlg") lb.innerHTML = [1,2,3,4].map(l => `<h2 style="margin-top:14px">${LEVELS[l]}</h2><div class="grid">${DIALOGUES.filter(d => d.level === l).map(d => `<a class="card tile" href="#/listen/${d.id}"><h3>${esc(d.title)}</h3><div class="sub">${esc(d.topic)} · ${S.listen[d.id] != null ? "Đúng " + S.listen[d.id] + "%" : "Chưa nghe"}</div></a>`).join("")}</div>`).join("");
  else if (tab === "vid") lb.innerHTML = `<p class="muted">Video mở trên YouTube. Mẹo: xem 1 lần không phụ đề → 1 lần phụ đề tiếng Anh → chép 5 câu hay vào Trợ lý để hỏi nghĩa → nhại theo (shadowing).</p>
    <div class="grid">${VIDEOS.map(v => `<a class="card tile" href="${esc(v.url)}" target="_blank" rel="noopener"><div class="chip small">${LEVELS[v.level]}</div><h3 style="margin-top:8px">${esc(v.title)}</h3><div class="sub">${esc(v.tip)}</div></a>`).join("")}</div>`;
  else {
    lb.innerHTML = `<div class="tabs">${[1,2,3,4].map(l => `<button data-l="${l}" class="${l===lv?"on":""}">${LEVELS[l]}</button>`).join("")}</div><div id="dc"></div>`;
    $$("[data-l]", lb).forEach(b => b.onclick = () => { sessionStorage.llv = b.dataset.l; listenPage(); });
    $("#dc").innerHTML = "Đang tải ngân hàng câu...";
    loadBank().then(() => { let i = 0;
    const show = () => {
      const x = pickBank(lv, true) || pickBank(lv, false), s = x.en; i++;
      $("#dc").innerHTML = `<div class="card" style="max-width:640px"><div class="chip">Câu ${i} · ${BANK[lv].length.toLocaleString("vi-VN")} câu ở cấp này</div>
      <div class="row" style="margin:12px 0"><button class="btn sm" id="p1">${ico("play",14)} Nghe</button><button class="btn sm" id="p2">${ico("play",14)} Nghe chậm</button></div>
      <input type="text" id="dv" autocomplete="off" placeholder="Gõ lại câu bạn nghe được..."><div class="row" style="margin-top:10px"><button class="btn primary" id="dk">Kiểm tra</button><button class="btn" id="dsk">Bỏ qua</button></div><div id="dr"></div></div>`;
      $("#p1").onclick = () => playReal(x); $("#p2").onclick = () => playReal(x, true); playReal(x);
      const chk = () => { const c = compare(s, $("#dv").value); S.dict.n = (S.dict.n || 0) + 1;
        if (c.score >= 90) { reward("ok"); addXP(5, "Chép chính tả"); } else { reward("bad"); save(); }
        $("#dr").innerHTML = `<div class="explain diff"><b>${c.score}%</b> — ${c.html}<div class="vn" style="margin-top:4px">${esc(x.vn)}</div>${credit(x)}<span class="small muted">Xanh: nghe đúng · Đỏ gạch: nghe sót/sai</span></div><button class="btn primary" id="dn" style="margin-top:10px">Câu tiếp →</button>`;
        $("#dn").onclick = show; };
      $("#dk").onclick = chk; $("#dsk").onclick = show; $("#dv").onkeydown = e => { if (e.key === "Enter") chk(); }; $("#dv").focus();
    };
    show(); });
  }
}

/* ---------------- Luyện nói ---------------- */
function micBlock(target, onScore){
  const box = document.createElement("div");
  box.innerHTML = SR ? `<button class="mic" title="Bấm rồi nói">${ico("mic",34)}</button><p class="small muted" style="text-align:center">Bấm micro rồi đọc to câu trên</p><div class="res"></div>` : srWarn;
  const mic = $(".mic", box);
  if (mic) mic.onclick = async () => {
    stopSay(); mic.classList.add("on");
    try { const said = await hear(); mic.classList.remove("on");
      const c = compare(target, said);
      $(".res", box).innerHTML = `<div class="score" style="color:${c.score>=80?"var(--ok)":c.score>=50?"var(--lane)":"var(--bad)"}">${c.score}%</div><div class="explain diff">${c.html}<div class="small muted" style="margin-top:6px">Máy nghe được: "${esc(said || "(không nghe rõ)")}"</div></div>`;
      if (c.score >= 80) reward("ok"); else reward("bad");
      onScore?.(c.score);
    } catch(e){ mic.classList.remove("on"); $(".res", box).innerHTML = `<div class="explain">${e === "not-allowed" ? "Bạn cần cho phép dùng micro (biểu tượng ổ khóa cạnh địa chỉ web)." : "Không nghe được, thử lại nhé. (" + esc(e) + ")"}</div>`; }
  };
  return box;
}
function speakPage(arg){
  if (arg && arg.startsWith("role-")) return roleplay(DIALOGUES.find(d => "role-" + d.id === arg));
  const tab = sessionStorage.stab || "sh", lv = +(sessionStorage.slv || S.level || 1);
  view.innerHTML = `<h1>Luyện nói</h1>
  <div class="tabs">${[["sh","Shadowing (nói đuổi)"],["real","Shadowing giọng người thật"],["role","Hội thoại phân vai"],["free","Nói tự do / TOEIC Speaking"]].map(([k,t]) => `<button data-t="${k}" class="${tab===k?"on":""}">${t}</button>`).join("")}</div><div id="sb"></div>`;
  $$(".tabs button").forEach(b => b.onclick = () => { sessionStorage.stab = b.dataset.t; speakPage(); });
  const sb = $("#sb");
  if (tab === "role") { sb.innerHTML = `<p class="muted">Chọn hội thoại, chọn vai. Máy sẽ nói vai kia, bạn nói vai của mình.</p><div class="grid">${DIALOGUES.map(d => `<a class="card tile" href="#/speak/role-${d.id}"><div class="chip small">${LEVELS[d.level]}</div><h3 style="margin-top:6px">${esc(d.title)}</h3><div class="sub">${esc(d.topic)}</div></a>`).join("")}</div>`; return; }
  const lvTabs = `<div class="tabs">${[1,2,3,4].map(l => `<button data-l="${l}" class="${l===lv?"on":""}">${LEVELS[l]}</button>`).join("")}</div>`;
  if (tab === "real") {
    sb.innerHTML = lvTabs + `<p class="muted small">Câu thật do người bản xứ đọc (Tatoeba). Nghe → bắt chước giọng → bấm micro nói lại.</p><div id="sc">Đang tải...</div>`;
    $$("[data-l]", sb).forEach(b => b.onclick = () => { sessionStorage.slv = b.dataset.l; speakPage(); });
    loadBank().then(() => { const show = () => { const x = pickBank(lv, true) || pickBank(lv, false);
      $("#sc").innerHTML = `<div class="card" style="max-width:640px;margin:0 auto;text-align:center"><p style="font-size:22px;font-weight:700;margin:6px 0 4px">${esc(x.en)}</p><p class="vn">${esc(x.vn)}</p>
      <div class="row" style="justify-content:center"><button class="btn sm" id="r1">${ico("play",14)} Nghe</button><button class="btn sm" id="r2">${ico("play",14)} Chậm</button></div><div id="mb"></div>${credit(x)}
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="nx">Câu khác →</button></div></div>`;
      $("#r1").onclick = () => playReal(x); $("#r2").onclick = () => playReal(x, true); playReal(x);
      $("#mb").append(micBlock(x.en, sc => { S.speak["real" + lv] = Math.max(S.speak["real" + lv] || 0, sc); if (sc >= 80) addXP(4, "Shadowing giọng thật"); else save(); }));
      $("#nx").onclick = show; }; show(); });
    return;
  }
  if (tab === "sh") {
    const list = SHADOWING[lv].map(x => Array.isArray(x) ? x : [x, ""]); let i = +(sessionStorage["shi"+lv] || 0) % list.length;
    sb.innerHTML = lvTabs + `<p class="muted small">Shadowing: nghe câu mẫu, bắt chước y hệt ngữ điệu, rồi bấm micro nói lại. Đạt từ 80% là tốt.</p><div id="sc"></div>`;
    const show = () => {
      const [en, vn] = list[i];
      $("#sc").innerHTML = `<div class="card" style="max-width:640px;margin:0 auto;text-align:center"><div class="chip">Câu ${i+1}/${list.length}</div>
      <p style="font-size:22px;font-weight:700;margin:14px 0 4px">${esc(en)}</p>${vn?`<p class="vn">${esc(vn)}</p>`:""}
      <div class="row" style="justify-content:center">${speakBtn(en," Nghe mẫu")}<button class="btn sm" data-say="${esc(en)}" data-rate=".65">${ico("play",14)} Chậm</button></div><div id="mb"></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="pv">← Trước</button><button class="btn primary" id="nx">Câu tiếp →</button></div></div>`;
      $("#mb").append(micBlock(en, sc => { const k = lv + "_" + i; S.speak[k] = Math.max(S.speak[k] || 0, sc); if (sc >= 80) addXP(4, "Shadowing"); else save(); }));
      $("#nx").onclick = () => { i = (i + 1) % list.length; sessionStorage["shi"+lv] = i; show(); };
      $("#pv").onclick = () => { i = (i - 1 + list.length) % list.length; sessionStorage["shi"+lv] = i; show(); };
      say(en);
    };
    show();
  } else {
    const ps = SPEAK_PROMPTS.filter(p => p.level === lv);
    sb.innerHTML = lvTabs + ps.map((p,k) => `<div class="card" style="margin-bottom:12px"><div class="chip small">${esc(p.type)}</div><p style="font-size:18px;font-weight:600;margin:10px 0">${esc(p.prompt)} ${speakBtn(p.prompt)}</p>
      <details><summary class="small">Gợi ý cách trả lời</summary><pre class="tpl">${esc(p.hint)}</pre></details>
      ${SR ? `<div class="row" style="margin-top:10px"><button class="btn primary" data-rec="${k}">${ico("mic",16)} Bắt đầu nói</button></div>` : srWarn}
      <textarea data-tx="${k}" style="min-height:90px;margin-top:10px" placeholder="Lời bạn nói sẽ hiện ở đây (có thể sửa hoặc tự gõ)"></textarea>
      <div class="row" style="margin-top:8px"><button class="btn yellow" data-fb="${k}">Nhờ Trợ lý nhận xét</button></div><div data-out="${k}"></div></div>`).join("");
    $$("[data-l]", sb).forEach(b => b.onclick = () => { sessionStorage.slv = b.dataset.l; speakPage(); });
    $$("[data-rec]").forEach(b => b.onclick = async () => {
      const k = b.dataset.rec; b.textContent = "Đang nghe... (nói xong sẽ tự dừng)"; b.disabled = true;
      try { const t = await hear(); const ta = $(`[data-tx="${k}"]`); ta.value = (ta.value + " " + t).trim(); if (t) addXP(5, "Nói tự do"); } catch(e){}
      b.disabled = false; b.innerHTML = `${ico("mic",16)} Nói tiếp`;
    });
    $$("[data-fb]").forEach(b => b.onclick = async () => {
      const k = b.dataset.fb, p = ps[k], txt = $(`[data-tx="${k}"]`).value.trim(), out = $(`[data-out="${k}"]`);
      if (!txt) return out.innerHTML = `<div class="explain">Hãy nói hoặc gõ câu trả lời trước.</div>`;
      out.innerHTML = `<div class="explain">Đang nhận xét...</div>`;
      const fb = await askAI(`Tôi đang luyện nói tiếng Anh (trình độ ${LEVELS[S.level||1]}). Đề: "${p.prompt}". Câu trả lời của tôi (chuyển từ giọng nói): "${txt}". Hãy: 1) chấm điểm /10, 2) chỉ ra lỗi ngữ pháp, từ vựng, 3) viết lại bản tốt hơn, 4) gợi ý 3 cụm từ hay. Giải thích bằng tiếng Việt, ngắn gọn.`);
      out.innerHTML = ""; const d = document.createElement("div"); d.className = "explain"; d.style.whiteSpace = "pre-wrap"; d.textContent = fb; out.append(d);
    });
  }
}
function roleplay(d){
  if (!d) return go("speak");
  let role = null, i = 0, total = 0, cnt = 0;
  const pick = () => {
    const roles = [...new Set(d.lines.map(l => l[0]))];
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="#/speak">← Luyện nói</a></div><h1>Đóng vai: ${esc(d.title)}</h1>
    <div class="card"><p>Bạn muốn đóng vai nào?</p><div class="row">${roles.map(r => `<button class="btn primary" data-r="${r}">Vai ${r}: "${esc(d.lines.find(l => l[0] === r)[1].slice(0, 40))}..."</button>`).join("")}</div>
    <label><input type="checkbox" id="hard"> Thử thách: ẩn câu của tôi (chỉ hiện nghĩa tiếng Việt)</label></div>${SR ? "" : srWarn}`;
    $$("[data-r]").forEach(b => b.onclick = () => { role = b.dataset.r; hard = $("#hard").checked; step(); });
  };
  let hard = false;
  const step = async () => {
    if (i >= d.lines.length) {
      const avg = cnt ? Math.round(total / cnt) : 0; S.speak["role-" + d.id] = avg; addXP(15 + Math.round(avg / 10), "Đóng vai");
      reward("big", `Hoàn thành vai diễn!<small>Điểm phát âm trung bình ${avg}%</small>`);
      view.innerHTML = `<h1>Hoàn thành!</h1><div class="card"><div class="score">${avg}%</div><div class="row" style="justify-content:center"><button class="btn" id="ag">Đóng vai lại</button><a class="btn primary" href="#/speak">Luyện nói</a></div></div>`;
      $("#ag").onclick = () => { i = 0; total = 0; cnt = 0; pick(); }; return;
    }
    const [w, en, vn] = d.lines[i];
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="#/speak">← Thoát</a><span class="chip">Lượt ${i+1}/${d.lines.length} · Vai của bạn: ${role}</span></div>
    <div class="card">${d.lines.slice(0, i).map(([w2,e2]) => `<div class="line"><div class="who ${w2}">${w2}</div><div>${esc(e2)}</div></div>`).join("")}
    <div class="line playing"><div class="who ${w}">${w}</div><div style="flex:1">${w === role && hard ? `<div class="vn">${esc(vn)}</div>` : `<div><b>${esc(en)}</b></div><div class="vn">${esc(vn)}</div>`}</div></div></div><div id="act"></div>`;
    if (w !== role) { await say(en, {voice: w === "B" ? 1 : 0, pitch: w === "B" ? .85 : 1.1}); i++; step(); }
    else {
      const act = $("#act"); act.append(micBlock(en, sc => { total += sc; cnt++; }));
      const nx = document.createElement("div"); nx.className = "row"; nx.style.justifyContent = "center";
      nx.innerHTML = `${speakBtn(en," Nghe mẫu")}<button class="btn primary" id="go">Tiếp →</button>`; act.append(nx);
      $("#go").onclick = () => { i++; step(); };
    }
  };
  pick();
}

/* ---------------- Luyện viết ---------------- */
function offlineCheck(txt, min){
  const words = txt.trim().split(/\s+/).filter(Boolean), tips = [];
  if (words.length < min) tips.push(`Bài còn ngắn: ${words.length}/${min} từ tối thiểu.`);
  const sents = txt.split(/(?<=[.!?])\s+/).filter(s => s.trim());
  if (sents.some(s => /^[a-z]/.test(s.trim()))) tips.push("Có câu chưa viết hoa chữ cái đầu.");
  if (/\bi\b/.test(txt)) tips.push('Đại từ "I" luôn viết hoa.');
  if (!/[.!?]\s*$/.test(txt.trim())) tips.push("Câu cuối nên kết thúc bằng dấu chấm.");
  const rep = Object.entries(words.reduce((a,w) => { w = w.toLowerCase().replace(/\W/g,""); if (w.length > 3) a[w] = (a[w]||0) + 1; return a; }, {})).filter(([,n]) => n >= 4).map(([w]) => w);
  if (rep.length) tips.push("Lặp từ nhiều lần: " + rep.join(", ") + ". Thử dùng từ đồng nghĩa.");
  if (/\b(he|she|it)\s+(go|have|do|want|like|work)\b/i.test(txt)) tips.push("He/She/It + động từ ở hiện tại đơn cần thêm s/es (goes, has, does...).");
  return {count: words.length, tips};
}
function writePage(arg){
  if (arg) {
    const w = WRITING.find(x => x.id === arg); if (!w) return go("write");
    const st = S.write[w.id] || {text:""};
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="#/write">← Danh sách</a><span class="chip">${LEVELS[w.level]} · ${esc(w.type)}</span></div>
    <h1>${esc(w.title)}</h1><div class="grid2"><div class="card"><h3>Đề bài</h3><p>${esc(w.task)}</p><h3>Dàn ý mẫu</h3><pre class="tpl">${esc(w.template)}</pre>
    <div class="row"><button class="btn sm" id="ins">Chèn dàn ý vào bài</button><button class="btn sm" id="smp">Xem bài mẫu</button></div><div id="sm"></div></div>
    <div class="card"><h3>Bài của bạn</h3><textarea id="tx" placeholder="Viết bài ở đây... (tự động lưu)">${esc(st.text)}</textarea>
    <div class="row" style="justify-content:space-between;margin-top:8px"><span class="chip" id="wc">0 từ</span><button class="btn primary" id="sub">Nộp & chấm bài</button></div><div id="fb"></div></div></div>`;
    const tx = $("#tx"), wc = () => $("#wc").textContent = tx.value.trim().split(/\s+/).filter(Boolean).length + ` / ${w.min}+ từ`; wc();
    tx.oninput = () => { S.write[w.id] = Object.assign(S.write[w.id] || {}, {text: tx.value}); save(); wc(); };
    $("#ins").onclick = () => { tx.value = w.template + (tx.value ? "\n\n" + tx.value : ""); tx.oninput(); };
    $("#smp").onclick = () => $("#sm").innerHTML = `<pre class="tpl">${esc(w.sample)}</pre>${speakBtn(w.sample," Nghe bài mẫu")}`;
    $("#sub").onclick = async () => {
      const txt = tx.value.trim(); if (!txt) return; const c = offlineCheck(txt, w.min);
      $("#fb").innerHTML = `<div class="explain"><b>Kiểm tra nhanh:</b> ${c.count} từ.<br>${c.tips.length ? c.tips.map(esc).join("<br>") : "Hình thức tốt!"}</div><div class="explain" id="ai">${S.ai.key ? "Trợ lý đang chấm chi tiết..." : 'Muốn chấm chi tiết (điểm, sửa lỗi, viết lại)? Thêm khóa Gemini miễn phí trong <a href="#/settings">Cài đặt</a>. Hoặc so với bài mẫu bên trái.'}</div>`;
      S.write[w.id] = {text: txt, done: true}; addXP(20, "Nộp bài viết"); reward("big", "Đã nộp bài!<small>Mỗi bài viết là một bước tiến</small>");
      if (S.ai.key) { const r = await askAI(`Bạn là giáo viên chấm bài viết tiếng Anh cho người Việt (trình độ ${LEVELS[w.level]}). Đề: "${w.task}". Bài làm:\n"""${txt}"""\nHãy trả lời bằng tiếng Việt: 1) Điểm /10 (nếu là TOEIC Writing thì quy đổi thang 0–5). 2) Liệt kê từng lỗi: câu sai → câu đúng → giải thích ngắn. 3) Viết lại toàn bài ở mức tốt hơn một bậc. 4) 3 lời khuyên để tiến bộ.`);
        $("#ai").style.whiteSpace = "pre-wrap"; $("#ai").textContent = r; }
    };
    return;
  }
  const wt = sessionStorage.wtab || "essay";
  const wtabs = `<div class="tabs">${[["essay","Bài viết có đề"],["samples","Bài văn mẫu"],["build","Ghép câu (Việt → Anh)"],["trans","Dịch câu"]].map(([k,t]) => `<button data-wt="${k}" class="${wt===k?"on":""}">${t}</button>`).join("")}</div>`;
  if (wt === "samples") return samplesPage(wtabs);
  if (wt !== "essay") return sentencePractice(wt, wtabs);
  view.innerHTML = `<h1>Luyện viết</h1>${wtabs}<p class="muted">Mỗi bài có đề, dàn ý và bài mẫu. Viết xong bấm "Nộp & chấm bài".</p>
  ${[1,2,3,4].map(l => `<h2 style="margin-top:16px">${LEVELS[l]}</h2><div class="grid">${WRITING.filter(w => w.level === l).map(w => `<a class="card tile" href="#/write/${w.id}"><div class="chip small">${esc(w.type)}</div><h3 style="margin-top:6px">${esc(w.title)}</h3><div class="sub">${S.write[w.id]?.done ? "Đã nộp" : S.write[w.id]?.text ? "Đang viết dở" : "Chưa làm"}</div></a>`).join("")}</div>`).join("")}`;
  $$("[data-wt]").forEach(b => b.onclick = () => { sessionStorage.wtab = b.dataset.wt; writePage(); });
}

function samplesPage(wtabs){
  const types = [...new Set(WRITING_SAMPLES.map(x => x.type))], ft = sessionStorage.wst || "";
  view.innerHTML = `<h1>Luyện viết</h1>${wtabs}<p class="muted">${WRITING_SAMPLES.length} bài văn mẫu từ dễ đến khó. Đọc bài, nghe đọc mẫu, rồi học thuộc các <b>cụm từ hay</b> để dùng trong bài của bạn.</p>
  <div class="tabs"><button data-st="" class="${!ft?"on":""}">Tất cả</button>${types.map(t => `<button data-st="${esc(t)}" class="${ft===t?"on":""}">${esc(t)}</button>`).join("")}</div>
  ${[1,2,3,4].map(l => { const list = WRITING_SAMPLES.filter(x => x.level === l && (!ft || x.type === ft)); return list.length ? `<h2 style="margin-top:14px">${LEVELS[l]}</h2>` + list.map(x => `<details class="card" style="margin-bottom:10px"><summary style="cursor:pointer"><span class="chip small">${esc(x.type)}</span> <b>${esc(x.title)}</b>${S.samples?.[x.id] ? ' <span class="chip small" style="color:var(--ok)">đã đọc</span>' : ""}</summary>
    <p class="small muted" style="margin-top:10px"><b>Tình huống:</b> ${esc(x.situation)}</p>
    <pre class="tpl">${esc(x.text)}</pre>
    <div class="row" style="margin:8px 0">${speakBtn(x.text.replace(/^(To|From|Subject):.*$/gm, "").slice(0, 1800), " Nghe đọc mẫu")}<button class="btn sm" data-tr="${x.id}">Đánh dấu đã đọc</button></div>
    <div class="explain"><b>Ý chính / Ghi chú:</b> ${esc(x.vn)}</div>
    <h3 style="margin-top:12px">Cụm từ hay</h3>${x.phrases.map(([e,v]) => `<div class="line"><div style="flex:1"><b>${esc(e)}</b><div class="vn">${esc(v)}</div></div>${speakBtn(e.replace(/\.\.\./g, ""))}</div>`).join("")}
  </details>`).join("") : ""; }).join("")}`;
  $$("[data-wt]").forEach(b => b.onclick = () => { sessionStorage.wtab = b.dataset.wt; writePage(); });
  $$("[data-st]").forEach(b => b.onclick = () => { sessionStorage.wst = b.dataset.st; writePage(); });
  $$("[data-tr]").forEach(b => b.onclick = () => { S.samples = S.samples || {}; if (!S.samples[b.dataset.tr]) { S.samples[b.dataset.tr] = today(); addXP(5, "Đọc bài văn mẫu"); } b.textContent = "Đã đọc ✓"; });
}
function sentencePractice(mode, wtabs){
  const lv = +(sessionStorage.wlv || S.level || 1);
  view.innerHTML = `<h1>Luyện viết</h1>${wtabs}<div class="tabs">${[1,2,3,4].map(l => `<button data-wl="${l}" class="${l===lv?"on":""}">${LEVELS[l]}</button>`).join("")}</div><div id="sp">Đang tải ngân hàng câu...</div>`;
  $$("[data-wt]").forEach(b => b.onclick = () => { sessionStorage.wtab = b.dataset.wt; writePage(); });
  $$("[data-wl]").forEach(b => b.onclick = () => { sessionStorage.wlv = b.dataset.wl; writePage(); });
  loadBank().then(() => {
    const show = () => {
      let x; do { x = pickBank(lv, false); } while (mode === "build" && x.en.split(" ").length > 12);
      const target = x.en;
      if (mode === "build") {
        const toks = target.split(" "); let picked = [];
        const pool = shuffle(toks.map((t,k) => ({t,k})));
        const draw = () => { $("#sp").innerHTML = `<div class="card" style="max-width:680px"><p class="muted small">Sắp xếp các từ thành câu tiếng Anh có nghĩa:</p><p style="font-size:20px;font-weight:700">${esc(x.vn)}</p>
          <div class="card" style="min-height:58px;background:var(--soft)">${picked.map((p,k) => `<button class="btn sm" data-un="${k}">${esc(p.t)}</button>`).join(" ") || '<span class="muted small">Chạm vào từ bên dưới...</span>'}</div>
          <div class="row" style="margin-top:10px">${pool.filter(p => !picked.includes(p)).map(p => `<button class="btn sm" data-pk="${p.k}">${esc(p.t)}</button>`).join("")}</div>
          <div class="row" style="margin-top:12px"><button class="btn primary" id="ck" ${picked.length < toks.length ? "disabled" : ""}>Kiểm tra</button><button class="btn" id="sk">Câu khác</button></div><div id="rs"></div></div>`;
          $$("[data-pk]").forEach(b => b.onclick = () => { picked.push(pool.find(p => p.k === +b.dataset.pk)); draw(); });
          $$("[data-un]").forEach(b => b.onclick = () => { picked.splice(+b.dataset.un, 1); draw(); });
          $("#sk").onclick = show;
          $("#ck").onclick = () => { const ans = picked.map(p => p.t).join(" "), ok = norm(ans).join(" ") === norm(target).join(" ");
            if (ok) { reward("ok"); addXP(4, "Ghép câu đúng"); } else reward("bad");
            $("#rs").innerHTML = `<div class="explain">${ok ? "Chính xác!" : "Chưa đúng. Đáp án:"} <b>${esc(target)}</b>${credit(x)}</div><div class="row" style="margin-top:8px"><button class="btn sm" id="pl">${ico("play",14)} Nghe</button><button class="btn primary" id="nx">Câu tiếp →</button></div>`;
            $("#pl").onclick = () => playReal(x); $("#nx").onclick = show; playReal(x); };
        };
        draw();
      } else {
        $("#sp").innerHTML = `<div class="card" style="max-width:680px"><p class="muted small">Dịch sang tiếng Anh:</p><p style="font-size:20px;font-weight:700">${esc(x.vn)}</p>
          <textarea id="tr" style="min-height:90px" placeholder="Gõ câu tiếng Anh..."></textarea><div class="row" style="margin-top:10px"><button class="btn primary" id="ck">Kiểm tra</button><button class="btn" id="sk">Câu khác</button></div><div id="rs"></div></div>`;
        $("#sk").onclick = show;
        $("#ck").onclick = async () => { const v = $("#tr").value.trim(); if (!v) return; const c = compare(target, v);
          $("#rs").innerHTML = `<div class="explain diff">Độ giống câu mẫu: <b>${c.score}%</b><br>Câu mẫu: <b>${esc(target)}</b>${credit(x)}<div class="small muted">Có nhiều cách dịch đúng – không cần giống 100%.</div></div><div id="ai"></div><div class="row" style="margin-top:8px"><button class="btn sm" id="pl">${ico("play",14)} Nghe</button><button class="btn primary" id="nx">Câu tiếp →</button></div>`;
          $("#pl").onclick = () => playReal(x); $("#nx").onclick = show; addXP(c.score >= 70 ? 4 : 1, "Dịch câu"); if (c.score >= 70) reward("ok");
          if (S.ai.key) { $("#ai").innerHTML = '<div class="explain">Trợ lý đang nhận xét...</div>'; const r = await askAI(`Câu tiếng Việt: "${x.vn}". Bản dịch của tôi: "${v}". Câu mẫu: "${target}". Bản dịch của tôi đúng chưa? Chỉ ra lỗi ngữ pháp/từ vựng (nếu có) và gợi ý câu tự nhiên hơn. Trả lời ngắn bằng tiếng Việt.`); const d = document.createElement("div"); d.className = "explain"; d.style.whiteSpace = "pre-wrap"; d.textContent = r; $("#ai").innerHTML = ""; $("#ai").append(d); } };
      }
    };
    show();
  });
}

/* ---------------- Luyện đề TOEIC ---------------- */
function toeicPage(){
  const tab = sessionStorage.ttab || "p5";
  view.innerHTML = `<h1>Luyện đề TOEIC</h1><p class="muted">Ngân hàng: ${TOEIC_P2.length} câu Part 2 · ${TOEIC_P34.length} bài Part 3–4 · ${TOEIC_P5.length} câu Part 5 · ${TOEIC_P6.length} bài Part 6 · ${TOEIC_P7.length} bài Part 7. Câu hỏi soạn theo đúng dạng đề thi.</p>
  <div class="tabs">${[["mock","Thi thử mini (có giờ)"],["gram","Ngữ pháp theo chủ đề"],["p2","Part 2 – Hỏi đáp"],["p34","Part 3–4 – Hội thoại, bài nói"],["p5","Part 5 – Điền câu"],["p6","Part 6 – Điền đoạn văn"],["p7","Part 7 – Đọc hiểu"]].map(([k,t]) => `<button data-t="${k}" class="${tab===k?"on":""}">${t}</button>`).join("")}</div><div id="tb"></div>`;
  $$("[data-t]").forEach(b => b.onclick = () => { sessionStorage.ttab = b.dataset.t; toeicPage(); });
  const tb = $("#tb");
  const finish = (r, n, name) => { S.toeic = S.toeic || {}; S.toeic[name] = (S.toeic[name] || 0) + r; addXP(r * 3, name); if (r / n >= .8) reward("big", `${r}/${n} câu đúng!<small>${name}</small>`);
    tb.innerHTML = `<div class="card"><div class="score">${r}/${n}</div><div class="row" style="justify-content:center"><button class="btn primary" id="ag">Làm tiếp</button></div></div>`; $("#ag").onclick = toeicPage; };
  if (tab === "mock") return mockTest(tb);
  if (tab === "gram") {
    const pool = g => g.quiz.concat(window.GRAMMAR_EX?.[g.id] || []), total = GRAMMAR.reduce((a, g) => a + pool(g).length, 0);
    tb.innerHTML = `<div class="card" style="max-width:680px"><p>Ngân hàng <b>${total.toLocaleString("vi-VN")} câu</b> ngữ pháp, chia theo ${GRAMMAR.length} chủ đề. Chọn chủ đề rồi làm 20 câu.</p>
      <label for="gsel">Chủ đề</label><select id="gsel"><option value="">Trộn tất cả chủ đề (theo trình độ của bạn)</option>${[1,2,3,4].map(l => `<optgroup label="${LEVELS[l]}">${GRAMMAR.filter(g => g.level === l).map(g => `<option value="${g.id}">${esc(g.title)} (${pool(g).length} câu)</option>`).join("")}</optgroup>`).join("")}</select>
      <div class="row" style="margin-top:12px"><button class="btn primary" id="gst">Bắt đầu 20 câu</button></div></div>`;
    $("#gst").onclick = () => {
      const id = $("#gsel").value, lv = S.level || 1;
      const src = id ? pool(GRAMMAR.find(g => g.id === id)).map(q => [q, id]) : GRAMMAR.filter(g => g.level <= Math.max(lv, 2)).flatMap(g => pool(g).map(q => [q, g.id]));
      const items = shuffle(src).slice(0, 20).map(([[q, opts, ans, why], gid]) => ({part: "Ngữ pháp", head: `<div class="chip small">${esc(GRAMMAR.find(g => g.id === gid).title)}</div>`, q, opts, ans, why}));
      runItems(items, tb, (r, n) => finish(r, n, "Ngữ pháp"));
    };
    return;
  }
  if (tab === "p34") {
    const set = shuffle(TOEIC_P34).slice(0, 3);
    return runItems(set.flatMap(toItems34), tb, (r, n) => finish(r, n, "Part 3–4"));
  }
  if (tab === "p5") { const qs = shuffle(TOEIC_P5).slice(0, 10); mcQuiz(qs, (r, n) => finish(r, n, "Part 5"), tb); }
  else if (tab === "p2") {
    const qs = shuffle(TOEIC_P2).slice(0, 8); let i = 0, right = 0;
    const show = () => { if (i >= qs.length) return finish(right, qs.length, "Part 2");
      const [q, opts0, ans0, why] = qs[i]; const [opts, ans] = mixOpts(opts0, ans0);
      tb.innerHTML = `<div class="card" style="max-width:640px"><div class="chip">Câu ${i+1}/${qs.length}</div><p class="muted small" style="margin-top:8px">Nghe câu hỏi và 3 câu trả lời (A, B, C), chọn câu phù hợp nhất. Lời được ẩn như thi thật.</p>
        <button class="btn yellow" id="pl">${ico("play",16)} Nghe</button><div style="margin-top:10px">${["A","B","C"].map((l,k) => `<button class="opt" data-k="${k}">(${l})</button>`).join("")}</div><div id="ex"></div></div>`;
      const play = async () => { stopSay(); await say(q, {voice: 0, pitch: 1.1}); for (let k = 0; k < 3; k++) { await new Promise(r => setTimeout(r, 400)); await say(["A","B","C"][k] + ". " + opts[k], {voice: 1, pitch: .85}); } };
      $("#pl").onclick = play; play();
      $$(".opt", tb).forEach(b => b.onclick = () => { if ($("#nx")) return; const k = +b.dataset.k, ok = k === ans; stopSay();
        b.classList.add(ok ? "right" : "wrong"); $$(".opt", tb)[ans].classList.add("right"); if (ok) { right++; reward("ok"); } else reward("bad");
        $("#ex").innerHTML = `<div class="explain"><b>${esc(q)}</b><br>${opts.map((o,j) => `(${"ABC"[j]}) ${esc(o)}`).join("<br>")}<br><i>${esc(why)}</i></div><button class="btn primary" id="nx" style="margin-top:10px">Tiếp →</button>`;
        $("#nx").onclick = () => { i++; show(); }; });
    };
    show();
  } else {
    const set = tab === "p6" ? TOEIC_P6 : TOEIC_P7, pi = +(sessionStorage[tab + "i"] || 0) % set.length, P = set[pi];
    sessionStorage[tab + "i"] = pi + 1;
    tb.innerHTML = `<div class="grid2"><div class="card"><div class="chip small">${esc(P.title)} · bài ${pi+1}/${set.length}</div><pre class="tpl" style="margin-top:10px;background:var(--surface);padding:0">${esc(P.text)}</pre></div><div id="qq"></div></div>`;
    const items = P.q.map((q, k) => [tab === "p6" ? `Chỗ trống [${k+1}]` : q[0], q[1], q[2], q[3] || ""]);
    mcQuiz(items, (r, n) => finish(r, n, tab === "p6" ? "Part 6" : "Part 7"), $("#qq"));
  }
}

async function playSet(d){ stopSay(); for (const [w, en] of d.lines) { await say(en, {voice: w === "B" ? 1 : w === "N" ? 2 : 0, pitch: w === "B" ? .85 : w === "N" ? 1 : 1.1}); await new Promise(r => setTimeout(r, 300)); } }
function toItems34(d){
  return d.quiz.map((q, k) => ({part: d.part === 4 ? "Part 4" : "Part 3", head: `<div class="chip small">${d.part === 4 ? "Part 4 – Bài nói" : "Part 3 – Hội thoại"}: ${esc(d.title)}</div>`,
    q: q[0], opts: q[1], ans: q[2], why: "", audio: () => playSet(d), autoplay: k === 0, script: d.lines.map(l => l[0] + ": " + l[1]).join("\n")}));
}
function itemsP2(n){ return shuffle(TOEIC_P2).slice(0, n).map(([q, opts0, ans0, why]) => { const [opts, ans] = mixOpts(opts0, ans0); return {fixed: true, part: "Part 2", head: '<div class="chip small">Part 2 – Hỏi đáp</div>', q: "Nghe câu hỏi và chọn câu trả lời đúng nhất.", opts: ["(A)","(B)","(C)"], ans, why: `${q} — ${opts.map((o,j) => "(" + "ABC"[j] + ") " + o).join(" ")}. ${why}`,
  audio: async () => { stopSay(); await say(q, {voice: 0, pitch: 1.1}); for (let k = 0; k < 3; k++) { await new Promise(r => setTimeout(r, 350)); await say("ABC"[k] + ". " + opts[k], {voice: 1, pitch: .85}); } }, autoplay: true}; }); }
function itemsP5(n){ return shuffle(TOEIC_P5).slice(0, n).map(([q, opts, ans, why]) => ({part: "Part 5", head: '<div class="chip small">Part 5 – Điền vào câu</div>', q, opts, ans, why})); }
function itemsPassage(P, part){ return P.q.map((q, k) => ({part, head: `<div class="chip small">${part}: ${esc(P.title)}</div><pre class="tpl" style="margin-top:8px">${esc(P.text)}</pre>`, q: part === "Part 6" ? `Chỗ trống [${k+1}]` : q[0], opts: q[1], ans: q[2], why: q[3] || ""})); }
function runItems(items, holder, onEnd, opt = {}){
  let i = 0, right = 0; const byPart = {}; let left = opt.seconds || 0, timer = null;
  const fmt = t => `${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`;
  if (left) timer = setInterval(() => { left--; const c = $("#clock"); if (c) c.textContent = fmt(left); if (left <= 0) { clearInterval(timer); i = items.length; show(); } }, 1000);
  const show = () => {
    if (i >= items.length || !holder.isConnected) { clearInterval(timer); stopSay(); if (holder.isConnected) onEnd(right, items.length, byPart); return; }
    const it = items[i]; if (!it.fixed && !it.mixed) { [it.opts, it.ans] = mixOpts(it.opts, it.ans); it.mixed = true; } byPart[it.part] = byPart[it.part] || [0, 0]; byPart[it.part][1]++;
    holder.innerHTML = `<div class="card" style="max-width:760px"><div class="row" style="justify-content:space-between"><span class="chip">Câu ${i+1}/${items.length}</span>${left ? `<span class="chip">Còn <b id="clock">${fmt(left)}</b></span>` : ""}</div>
      <div style="margin-top:10px">${it.head || ""}</div>${it.audio ? `<button class="btn yellow" id="pa" style="margin-top:8px">${ico("play",16)} Nghe</button>` : ""}
      <p style="font-size:18px;font-weight:600;margin-top:10px">${esc(it.q)}</p>${it.opts.map((o,k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}<div id="ix"></div></div>`;
    if (it.audio) { $("#pa", holder).onclick = it.audio; if (it.autoplay) it.audio(); }
    $$(".opt", holder).forEach(b => b.onclick = () => {
      if ($("#inx", holder)) return; const k = +b.dataset.k, ok = k === it.ans;
      b.classList.add(ok ? "right" : "wrong"); $$(".opt", holder)[it.ans].classList.add("right");
      if (ok) { right++; byPart[it.part][0]++; reward("ok"); } else reward("bad");
      $("#ix", holder).innerHTML = `${it.why ? `<div class="explain">${esc(it.why)}</div>` : ""}${it.script ? `<details class="small" style="margin-top:6px"><summary>Xem lời bài nghe</summary><pre class="tpl">${esc(it.script)}</pre></details>` : ""}<div class="row" style="margin-top:10px"><button class="btn primary" id="inx">Tiếp →</button></div>`;
      $("#inx", holder).onclick = () => { i++; show(); };
    });
  };
  show();
}
function mockTest(tb){
  tb.innerHTML = `<div class="card" style="max-width:640px"><h3>Bài thi thử mini</h3><p>Khoảng 32 câu trộn đủ các Part: 5 câu Part 2, 2 bài Part 3–4, 10 câu Part 5, 1 bài Part 6, 2 bài Part 7. Thời gian <b>25 phút</b>. Hết giờ bài tự nộp.</p>
  <p class="small muted">Điểm quy đổi chỉ mang tính tham khảo để theo dõi tiến bộ, không thay thế đề thi thật.</p><button class="btn primary" id="go">Bắt đầu</button>
  ${(S.mocks || []).length ? `<h3 style="margin-top:16px">Lịch sử</h3>${S.mocks.slice(-8).reverse().map(m => `<div class="line"><span style="flex:1">${esc(m.d)}</span><b>${m.r}/${m.n}</b><span class="chip">~${m.est}</span></div>`).join("")}` : ""}</div>`;
  $("#go").onclick = () => {
    const items = [...itemsP2(5), ...shuffle(TOEIC_P34).slice(0, 2).flatMap(toItems34), ...itemsP5(10), ...itemsPassage(shuffle(TOEIC_P6)[0], "Part 6"), ...shuffle(TOEIC_P7).slice(0, 2).flatMap(P => itemsPassage(P, "Part 7"))];
    runItems(items, tb, (r, n, byPart) => {
      const est = Math.round((10 + r / n * 980) / 5) * 5;
      S.mocks = (S.mocks || []).concat({d: today(), r, n, est}); addXP(r * 4, "Thi thử");
      if (r / n >= .7) reward("big", `~${est} điểm!<small>Tiếp tục cố gắng nhé</small>`);
      tb.innerHTML = `<div class="card" style="max-width:640px"><h3>Kết quả thi thử</h3><div class="score">${r}/${n}</div><p style="text-align:center">Điểm quy đổi tham khảo: <b>~${est}/990</b></p>
        ${Object.entries(byPart).map(([p,[a,b]]) => `<div class="line"><span style="flex:1">${p}</span><b>${a}/${b}</b><div class="bar" style="width:40%"><i style="width:${a/b*100}%"></i></div></div>`).join("")}
        <p class="small muted">Part nào thấp thì luyện thêm Part đó và ôn bài ngữ pháp tương ứng.</p><button class="btn primary" id="ag">Thi lại</button></div>`;
      $("#ag").onclick = () => mockTest(tb);
    }, {seconds: 25 * 60});
  };
}

/* ---------------- Lộ trình học ---------------- */
function roadmapPage(){
  S.road = S.road || {};
  view.innerHTML = `<h1>Lộ trình tới TOEIC 900</h1><p class="muted">Xây dựng từ "Tổng hợp tài liệu học tập" của bạn. Mỗi bước có việc làm trong app và tài liệu tương ứng trong thư mục <b>Tài liệu học tập</b> trên máy tính. Đánh dấu khi hoàn thành.</p>
  ${ROADMAP.map(r => { const d = r.steps.filter(x => S.road[x.id]).length; return `<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(r.stage)}</h2><span class="chip">${esc(r.weeks)} · ${d}/${r.steps.length}</span></div>
    <p class="muted small">Mục tiêu: ${esc(r.goal)}</p><div class="bar"><i style="width:${d/r.steps.length*100}%"></i></div>
    ${r.steps.map(x => `<div class="line"><input type="checkbox" data-rd="${x.id}" ${S.road[x.id] ? "checked" : ""} style="width:22px;height:22px;flex:0 0 22px;margin-top:2px" aria-label="Hoàn thành"><div style="flex:1"><a href="${x.link}"><b>${esc(x.text)}</b></a>${x.book !== "—" ? `<div class="small muted">Tài liệu của bạn: ${esc(x.book)}</div>` : ""}</div></div>`).join("")}</div>`; }).join("")}`;
  $$("[data-rd]").forEach(c => c.onchange = () => { S.road[c.dataset.rd] = c.checked; save(); if (c.checked) { addXP(20, "Hoàn thành một bước lộ trình"); reward("big", "Thêm một bước!<small>Kiên trì là chìa khóa tới 900</small>"); } roadmapPage(); });
}

/* ---------------- Sách song ngữ ---------------- */
function booksPage(arg){
  if (arg) {
    const b = BOOKS.find(x => x.id === arg); if (!b) return go("books");
    view.innerHTML = `<div class="topbar"><a class="btn sm" href="#/books">← Tủ sách</a><span class="chip">${LEVELS[b.level]}</span></div>
    <h1>${esc(b.title)}</h1><p class="muted">${esc(b.vn)} · ${esc(b.author)}</p>
    <div class="row" style="margin-bottom:10px"><button class="btn primary" id="ra">${ico("play",16)} Đọc cả truyện</button><button class="btn" id="st">Dừng</button><button class="btn sm" id="tv">Ẩn/hiện tiếng Việt</button></div>
    <p class="small muted">Chạm vào một từ để tra nghĩa. Mẹo: đọc tiếng Anh trước, đoán nghĩa, rồi mới xem tiếng Việt.</p>
    <div class="card ${b.level >= 3 ? "hide-vn" : ""}" id="bk">${b.p.map(([en,vn],k) => `<div class="para"><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><div class="en" style="flex:1">${en.split(/(\s+)/).map(t => /\S/.test(t) ? `<span class="w">${esc(t)}</span>` : t).join("")}</div>${speakBtn(en)}</div><div class="vn">${esc(vn)}</div></div>`).join("")}</div>
    <div class="card" style="margin-top:12px"><h3>Từ khóa trong truyện</h3>${b.words.map(w => { const o = findWord(w); return `<span class="badge">${esc(w)}${o ? " – " + esc(o.vn) : ""}</span>`; }).join("")}</div>
    <div id="pop"></div><button class="btn ok" id="fin" style="margin-top:12px">Tôi đã đọc xong</button>`;
    $("#tv").onclick = () => $("#bk").classList.toggle("hide-vn");
    let reading = false;
    $("#ra").onclick = async () => { stopSay(); reading = true; for (const [en] of b.p) { if (!reading) break; await say(en); } };
    $("#st").onclick = () => { reading = false; stopSay(); };
    $$("#bk span.w").forEach(s => s.onclick = () => {
      const w = s.textContent.replace(/[^A-Za-z'-]/g,""), o = findWord(w); say(w);
      $("#pop").innerHTML = `<div class="modal" id="md"><div class="card"><h2>${esc(w)}</h2>${o ? `<p><span class="ipa">${esc(o.ipa)}</span> (${esc(o.pos)})</p><p><b>${esc(o.vn)}</b></p><p class="small"><i>${esc(o.ex)}</i></p>` : `<p class="muted">Từ này chưa có trong từ điển của app.</p>`}
      <div class="row">${speakBtn(w," Nghe")}<a class="btn" href="#/bot" data-ask="Nghĩa của từ '${esc(w)}' trong câu: ${esc(s.closest(".en").textContent)}">Hỏi Trợ lý</a><button class="btn primary" id="cl">Đóng</button></div></div></div>`;
      $("#cl").onclick = () => $("#pop").innerHTML = ""; $("#md").onclick = e => { if (e.target.id === "md") $("#pop").innerHTML = ""; };
    });
    $("#fin").onclick = () => { if (!S.books[b.id]) { S.books[b.id] = today(); addXP(15, "Đọc xong truyện"); reward("big", "Đọc xong một cuốn!<small>" + esc(b.title) + "</small>"); } else toast("Bạn đã đọc truyện này rồi"); };
    return;
  }
  view.innerHTML = `<h1>Sách song ngữ Anh – Việt</h1><p class="muted">Truyện ngụ ngôn kinh điển và truyện ngắn, xếp theo trình độ. Có đọc mẫu và tra từ khi chạm.</p>
  ${[1,2,3,4].map(l => `<h2 style="margin-top:16px">${LEVELS[l]}</h2><div class="grid">${BOOKS.filter(b => b.level === l).map(b => `<a class="card tile" href="#/books/${b.id}"><h3>${esc(b.title)}</h3><div class="sub">${esc(b.vn)}${S.books[b.id] ? " · Đã đọc" : ""}</div></a>`).join("")}</div>`).join("")}
  <h2 style="margin-top:20px">Đọc thêm miễn phí</h2><div class="grid">${BOOK_LINKS.map(x => `<a class="card tile" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join("")}</div>`;
}

/* ---------------- Trợ lý học tập ---------------- */
function sysPrompt(){
  return `Bạn là "Trợ lý RoadTo900", gia sư tiếng Anh thân thiện cho người Việt mất gốc muốn đạt TOEIC 900. Người học tên ${S.name || "bạn"}, trình độ: ${LEVELS[S.level||1]}, đã học ${learned()} từ, chuỗi ${S.streak} ngày.
Quy tắc: luôn trả lời bằng tiếng Việt dễ hiểu, câu ngắn, ví dụ tiếng Anh đơn giản kèm nghĩa. Khi sửa lỗi: câu sai → câu đúng → lý do. Khi giải thích từ: phiên âm IPA, nghĩa, từ loại, 2 câu ví dụ. Động viên người học. Không dùng định dạng markdown phức tạp (không bảng), có thể dùng gạch đầu dòng "-".`;
}
async function askAI(prompt, history){
  if (!S.ai.key) return offlineBot(prompt);
  const contents = (history || []).map(m => ({role: m.r === "me" ? "user" : "model", parts: [{text: m.t}]}));
  contents.push({role: "user", parts: [{text: prompt}]});
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(S.ai.model)}:generateContent`, {method: "POST",
      headers: {"Content-Type": "application/json", "x-goog-api-key": S.ai.key},
      body: JSON.stringify({systemInstruction: {parts: [{text: sysPrompt()}]}, contents})});
    const j = await r.json();
    if (!r.ok) return "Lỗi khi gọi Gemini: " + (j.error?.message || r.status) + "\nKiểm tra lại khóa trong Cài đặt.";
    return (j.candidates?.[0]?.content?.parts || []).map(p => p.text).join("").replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#+\s*/gm, "") || "(Không có câu trả lời)";
  } catch(e){ return "Không kết nối được tới Gemini. Kiểm tra mạng nhé.\n\n" + offlineBot(prompt); }
}
function offlineBot(q){
  const t = q.trim(), lo = t.toLowerCase();
  const enMatch = t.match(/['"“]([A-Za-z][A-Za-z' -]*)['"”]/);
  const cand = enMatch ? enMatch[1] : /^[A-Za-z' -]+\??$/.test(t) ? t.replace("?","") : null;
  if (cand) { const o = findWord(cand); if (o) return `${o.w} ${o.ipa} (${o.pos})\nNghĩa: ${o.vn}\nVí dụ: ${o.ex}${o.exvn ? "\n→ " + o.exvn : ""}\n(Chủ đề: ${TOPICS.find(x => x.id === o.topic).vn})`; }
  const gm = GRAMMAR.filter(g => { const k = g.title.toLowerCase(); return lo.split(/\s+/).filter(w => w.length > 2).some(w => k.includes(w)) && /thì|ngữ pháp|câu|mệnh đề|so sánh|bị động|điều kiện|to be|mạo từ|liên từ|đại từ|giả định|v-ing|to v/i.test(lo); });
  if (gm.length) return "Bạn xem các bài ngữ pháp này nhé:\n" + gm.slice(0,3).map(g => `- ${g.title}: ${g.formula}`).join("\n") + "\n(Vào mục Ngữ pháp để học và làm bài tập.)";
  const vnm = WLIST.filter(o => lo.length > 2 && o.vn.toLowerCase().split(/[,;]\s*/).some(v => v && lo.includes(v))).slice(0, 5);
  if (vnm.length) return "Các từ tiếng Anh liên quan:\n" + vnm.map(o => `- ${o.w} ${o.ipa}: ${o.vn}`).join("\n");
  if (/lộ trình|kế hoạch|bắt đầu|học thế nào|học như thế nào/.test(lo)) return `Lộ trình gợi ý cho bạn (${LEVELS[S.level||1]}):
- Mỗi ngày 30–45 phút: 10 từ mới + ôn từ đến hạn (15'), 1 phần ngữ pháp hoặc 1 bài nghe (15'), shadowing 5 câu (10').
- Cuối tuần: 1 bài viết + đọc 1 truyện song ngữ.
- Tháng 1–2: cấp Mất gốc & Sơ cấp. Tháng 3–6: TOEIC 450–650 (chủ đề 1–25). Tháng 7–12: TOEIC 650–900 (chủ đề 26–50) + luyện đề thật.
Quan trọng nhất: học MỖI NGÀY, đừng để đứt chuỗi!`;
  return `Mình đang ở chế độ ngoại tuyến nên có thể:
- Tra từ: gõ một từ tiếng Anh, ví dụ: deadline
- Tìm từ theo nghĩa Việt: "hợp đồng là gì"
- Gợi ý bài ngữ pháp: "thì hiện tại hoàn thành"
- Gợi ý lộ trình học: "lộ trình"
Muốn mình giải thích, sửa câu, dịch, trò chuyện như giáo viên thật: thêm khóa Gemini MIỄN PHÍ trong Cài đặt (làm 1 lần, mất 2 phút).`;
}
let pendingAsk = "";
document.addEventListener("click", e => { const a = e.target.closest("[data-ask]"); if (a) pendingAsk = a.dataset.ask; }, true);
function botPage(){
  view.innerHTML = `<h1>Trợ lý học tập</h1><p class="muted small">${S.ai.key ? "Đang dùng Gemini (thông minh)." : 'Chế độ cơ bản (ngoại tuyến). Bật trợ lý thông minh miễn phí trong <a href="#/settings">Cài đặt</a>.'}</p>
  <div class="row" style="margin-bottom:10px">${["Giải thích thì hiện tại hoàn thành","5 câu ví dụ với từ 'deadline'","Sửa câu: I am go to work yesterday","Lộ trình học 3 tháng cho tôi","Cách viết email xin nghỉ phép"].map(s => `<button class="btn sm" data-q="${esc(s)}">${esc(s)}</button>`).join("")}</div>
  <div class="chat" id="ch"></div>
  <form class="chatbox" id="cf"><input type="text" id="ci" placeholder="Hỏi bất cứ điều gì về tiếng Anh..." autocomplete="off">${SR ? `<button type="button" class="btn" id="cm" title="Nói">${ico("mic",18)}</button>` : ""}<button class="btn primary">Gửi</button></form>
  <div class="row"><button class="btn sm" id="clr">Xóa cuộc trò chuyện</button></div>`;
  const ch = $("#ch");
  const add = (r, t) => { const d = document.createElement("div"); d.className = "msg " + r; d.textContent = t; if (r === "bot") { const b = document.createElement("button"); b.className = "btn sm"; b.style.marginTop = "6px"; b.innerHTML = ico("play",14) + " Nghe phần tiếng Anh"; b.onclick = () => { const en = (t.match(/[A-Za-z][A-Za-z ,.'?!-]{6,}/g) || []).join(". "); stopSay(); say(en); }; d.append(document.createElement("br"), b); } ch.append(d); d.scrollIntoView({block:"end"}); return d; };
  if (!S.chat.length) add("bot", `Xin chào ${S.name || "bạn"}! Mình là Trợ lý RoadTo900. Bạn có thể hỏi nghĩa từ, nhờ giải thích ngữ pháp, sửa câu, hoặc xin lộ trình học.`);
  S.chat.slice(-30).forEach(m => add(m.r, m.t));
  const send = async q => {
    q = q.trim(); if (!q) return; add("me", q); $("#ci").value = "";
    const wait = add("bot", "Đang suy nghĩ...");
    const ans = await askAI(q, S.chat.slice(-10));
    wait.remove(); add("bot", ans); S.chat.push({r:"me",t:q},{r:"bot",t:ans}); S.chat = S.chat.slice(-60); save();
    addXP(1);
  };
  $("#cf").onsubmit = e => { e.preventDefault(); send($("#ci").value); };
  $$("[data-q]").forEach(b => b.onclick = () => send(b.dataset.q));
  $("#clr").onclick = () => { S.chat = []; save(); botPage(); };
  if ($("#cm")) $("#cm").onclick = async () => { $("#cm").classList.add("yellow"); try { $("#ci").value = await hear(); } catch(e){} $("#cm").classList.remove("yellow"); $("#ci").focus(); };
  if (pendingAsk) { const q = pendingAsk; pendingAsk = ""; send(q); }
}

/* ---------------- Cài đặt, thông báo, sao lưu ---------------- */
function settingsPage(){
  const ntfyLink = `https://ntfy.sh/${NTFY_TOPIC}`;
  view.innerHTML = `<h1>Cài đặt</h1><div class="grid2">
  <div class="card"><h3>Hồ sơ học tập</h3>
    <label for="nm">Tên của bạn</label><input type="text" id="nm" value="${esc(S.name)}">
    <label for="lv">Trình độ hiện tại</label><select id="lv">${[1,2,3,4].map(l => `<option value="${l}" ${S.level==l?"selected":""}>${LEVELS[l]}</option>`).join("")}</select>
    <label for="wpd">Số từ mới mỗi ngày</label><input type="number" id="wpd" min="1" max="60" value="${S.wordsPerDay}">
    <label for="rt">Tốc độ đọc</label><select id="rt">${[[.7,"Chậm"],[.9,"Vừa"],[1,"Bình thường"]].map(([v,t]) => `<option value="${v}" ${S.rate==v?"selected":""}>${t}</option>`).join("")}</select>
    <label><input type="checkbox" id="snd" ${S.sound?"checked":""}> Âm thanh & rung khi trả lời</label>
    <div class="row" style="margin-top:12px"><button class="btn primary" id="sv">Lưu</button><button class="btn" id="pt">Làm lại bài kiểm tra trình độ</button></div></div>
  <div class="card"><h3>Nhận từ vựng trên điện thoại</h3>
    <p class="small"><b>Cách 1 – Thông báo mọi lúc (khuyên dùng):</b></p>
    <ol class="small"><li>Cài app miễn phí <b>ntfy</b> (CH Play / App Store).</li><li>Mở ntfy → bấm <b>+</b> → nhập tên kênh: <b>${NTFY_TOPIC}</b> → Subscribe.</li><li>Xong! Mỗi ngày bạn sẽ nhận từ mới vào 7:30, 12:00, 20:30.</li></ol>
    <p class="small muted">Số từ/ngày và giờ gửi được đặt trong file notify-config.json của kho code (nhờ Claude đổi giúp). Xem trên web: <a href="${ntfyLink}" target="_blank" rel="noopener">${ntfyLink}</a></p>
    <p class="small"><b>Cách 2 – Thông báo của trình duyệt</b> (chỉ khi app đang mở hoặc chạy nền):</p>
    <label><input type="checkbox" id="non" ${S.notif.on?"checked":""}> Bật nhắc học vào các giờ:</label><input type="text" id="ntm" value="${esc(S.notif.times.join(", "))}">
    <div class="row" style="margin-top:8px"><button class="btn sm" id="ntest">Gửi thử thông báo</button></div></div>
  <div class="card"><h3>Trợ lý thông minh (miễn phí)</h3>
    <ol class="small"><li>Mở <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>, đăng nhập Gmail.</li><li>Bấm <b>Create API key</b> → sao chép khóa.</li><li>Dán vào ô dưới → Lưu.</li></ol>
    <p class="small muted">Khóa chỉ lưu trên máy của bạn, không gửi đi đâu khác ngoài Google.</p>
    <label for="ak">Khóa Gemini</label><input type="password" id="ak" value="${esc(S.ai.key)}" placeholder="AIza...">
    <label for="am">Mô hình</label><input type="text" id="am" value="${esc(S.ai.model)}">
    <div class="row" style="margin-top:10px"><button class="btn primary" id="aks">Lưu khóa</button><button class="btn" id="akt">Thử</button></div><div id="akr"></div></div>
  <div class="card"><h3>Sao lưu & chuyển máy</h3>
    <p class="small">Tiến độ tự lưu trên thiết bị này. Để học tiếp trên máy khác: bấm <b>Tải file sao lưu</b> → gửi file sang máy kia (Zalo, Gmail, Drive) → mở web trên máy kia → <b>Khôi phục</b>.</p>
    <div class="row"><button class="btn primary" id="exp">Tải file sao lưu</button><label class="btn" style="margin:0">Khôi phục từ file<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
    <p class="small muted" style="margin-top:10px">Lần lưu gần nhất: ${S.updated ? new Date(S.updated).toLocaleString("vi-VN") : "chưa có"}</p>
    <details style="margin-top:12px"><summary class="small">Nguồn dữ liệu & bản quyền</summary><p class="small muted">Câu ví dụ Anh – Việt và bản ghi âm: <a href="https://tatoeba.org" target="_blank" rel="noopener">Tatoeba</a> (câu: CC BY 2.0 FR; giọng đọc: giấy phép ghi theo từng câu). Danh sách 3000 từ thông dụng: tài liệu "3000 từ tiếng Anh thông dụng nhất" của người học. Chủ đề TOEIC dựa theo "600 Essential Words for the TOEIC". Bài học, hội thoại, đề TOEIC và truyện ngắn do RoadTo900Toeic biên soạn.</p></details>
    <div class="row" style="margin-top:14px"><button class="btn bad sm" id="rs">Xóa toàn bộ tiến độ</button></div><div id="rsc"></div></div></div>`;
  $("#sv").onclick = () => { S.name = $("#nm").value.trim(); S.level = +$("#lv").value; S.wordsPerDay = Math.max(1, Math.min(60, +$("#wpd").value || 10)); S.rate = +$("#rt").value; S.sound = $("#snd").checked; save(); toast("Đã lưu!"); };
  $("#pt").onclick = () => placement(true);
  $("#non").onchange = async e => { if (e.target.checked && "Notification" in window) { const p = await Notification.requestPermission(); if (p !== "granted") { e.target.checked = false; toast("Bạn chưa cho phép thông báo"); } }
    S.notif.on = e.target.checked; S.notif.times = $("#ntm").value.split(/[,\s]+/).filter(x => /^\d{1,2}:\d{2}$/.test(x)); save(); };
  $("#ntm").onchange = () => { S.notif.times = $("#ntm").value.split(/[,\s]+/).filter(x => /^\d{1,2}:\d{2}$/.test(x)); save(); };
  $("#ntest").onclick = () => notifyWords(true);
  $("#aks").onclick = () => { S.ai.key = $("#ak").value.trim(); S.ai.model = $("#am").value.trim() || "gemini-2.5-flash"; save(); toast("Đã lưu khóa"); };
  $("#akt").onclick = async () => { S.ai.key = $("#ak").value.trim(); S.ai.model = $("#am").value.trim() || "gemini-2.5-flash"; save(); $("#akr").innerHTML = '<div class="explain">Đang thử...</div>'; const r = await askAI("Chào bạn, hãy trả lời ngắn: 'Hello' nghĩa là gì?"); $("#akr").innerHTML = ""; const d = document.createElement("div"); d.className = "explain"; d.textContent = r; $("#akr").append(d); };
  $("#exp").onclick = () => { const b = new Blob([JSON.stringify(Object.assign({}, S, {ai: {key: "", model: S.ai.model}}))], {type: "application/json"}); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `roadto900-saoluu-${today()}.json`; document.body.append(a); a.click(); a.remove(); toast("Đã tải file sao lưu"); };
  $("#imp").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (typeof d.xp !== "number") throw 0; const key = S.ai.key; S = Object.assign(clone(DEF), d); if (!S.ai.key) S.ai.key = key; save(); reward("big", "Đã khôi phục!<small>Chào mừng trở lại</small>"); route(); } catch(err){ toast("File không hợp lệ"); } };
  $("#rs").onclick = () => { $("#rsc").innerHTML = `<div class="explain">Chắc chắn xóa hết? Không thể hoàn tác. <button class="btn bad sm" id="rs2">Xóa</button></div>`; $("#rs2").onclick = () => { S = clone(DEF); save(); location.hash = "#/home"; location.reload(); }; };
}
async function notifyWords(test){
  if (!("Notification" in window) || Notification.permission !== "granted") { if (test) toast("Hãy bật thông báo trước"); return; }
  const dw = dailyWords(), pick = shuffle(dw).slice(0, 3);
  const body = pick.map(o => `${o.w} ${o.ipa} – ${o.vn}`).join("\n") || "Vào ôn tập từ vựng nhé!";
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) reg.showNotification("RoadTo900 – Từ vựng hôm nay", {body, icon: "icon-192.png", badge: "icon-192.png", data: {url: APP_URL + "#/daily"}}); else new Notification("RoadTo900 – Từ vựng hôm nay", {body}); } catch(e){}
}
setInterval(() => {
  if (!S.notif.on) return; const now = new Date(), hm = now.toTimeString().slice(0,5), k = today() + hm;
  if (S.notif.times.map(t => t.padStart(5,"0")).includes(hm) && !S.notif.fired[k]) { S.notif.fired = {[k]: 1}; save(); notifyWords(); }
}, 30000);

/* ---------------- Kiểm tra trình độ (lần đầu) ---------------- */
function placement(again){
  const qs = [[1,"She ___ a teacher.",["am","is","are"],1],[1,"I have ___ apple.",["a","an","the"],1],[1,"'Hungry' nghĩa là:",["đói","mệt","vui"],0],
    [2,"I ___ to Da Lat last year.",["go","went","have gone"],1],[2,"This bag is ___ than that one.",["cheap","cheaper","cheapest"],1],[2,"How ___ money do you have?",["many","much","few"],1],
    [3,"The report must ___ by Friday.",["submit","be submitted","submitting"],1],[3,"We have worked here ___ 2019.",["for","since","from"],1],[3,"'Deadline' nghĩa là:",["hạn chót","hợp đồng","ngân sách"],0],
    [4,"___ you need help, call us.",["Should","Would","Had"],0],[4,"___ the rain, the event continued.",["Although","Despite","Because"],1],[4,"The manager requested that he ___ early.",["arrives","arrive","arrived"],1]];
  view.innerHTML = `<h1>${again ? "Kiểm tra trình độ" : "Chào mừng đến RoadTo900Toeic!"}</h1>
  <div class="card" style="max-width:640px"><label for="nm0">Bạn tên là gì?</label><input type="text" id="nm0" value="${esc(S.name)}" placeholder="Ví dụ: Chính">
  <p>Chọn trình độ của bạn, hoặc làm bài kiểm tra nhanh 12 câu (2 phút):</p>
  <div class="grid">${[1,2,3,4].map(l => `<button class="btn" data-pl="${l}">${LEVELS[l]}</button>`).join("")}</div>
  <div class="row" style="margin-top:12px"><button class="btn primary" id="pt0">Làm bài kiểm tra nhanh</button></div></div><div id="pq" style="max-width:640px;margin-top:14px"></div>`;
  const setLv = l => { S.name = $("#nm0")?.value.trim() || S.name; S.level = l; save(); reward("big", `Trình độ: ${LEVELS[l]}<small>Bắt đầu hành trình nào!</small>`); go("home"); };
  $$("[data-pl]").forEach(b => b.onclick = () => setLv(+b.dataset.pl));
  $("#pt0").onclick = () => { S.name = $("#nm0").value.trim(); save(); $("#pt0").disabled = true;
    mcQuiz(qs.map(q => [q[1], q[2], q[3], ""]), r => { const l = r <= 3 ? 1 : r <= 6 ? 2 : r <= 9 ? 3 : 4; $("#pq").innerHTML = `<div class="card"><p>Bạn đúng <b>${r}/12</b> câu. Trình độ gợi ý: <b>${LEVELS[l]}</b></p><button class="btn primary" id="ok0">Bắt đầu học</button></div>`; $("#ok0").onclick = () => setLv(l); }, $("#pq")); };
}

/* ---------------- Điều hướng ---------------- */
const ROUTES = {home, vocab: vocabPage, daily: dailyPage, review: reviewPage, grammar: grammarPage, listen: listenPage, speak: speakPage, toeic: toeicPage, roadmap: roadmapPage, write: writePage, books: booksPage, bot: botPage, settings: settingsPage};
function go(p){ location.hash = "#/" + p; }
function route(){
  stopSay(); playing = false; $$("body > .modal").forEach(m => m.remove());
  const [p, arg] = location.hash.replace(/^#\/?/, "").split("/");
  if (!S.level && p !== "settings") { renderNav(""); return placement(false); }
  const fn = ROUTES[p] || home; renderNav(ROUTES[p] ? (p === "daily" || p === "review" ? "vocab" : p) : "home");
  try { fn(arg); } catch(e){ view.innerHTML = `<div class="card">Có lỗi: ${esc(e.message)}. <a href="#/home">Về trang chủ</a></div>`; console.error(e); }
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
loadVocab().then(route).catch(e => { view.innerHTML = `<div class="card">Không tải được dữ liệu từ vựng. Kiểm tra mạng rồi tải lại trang.</div>`; });
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
