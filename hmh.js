"use strict";
/* ---------- data ---------- */
const VIDEOS = {
  4:{id:"hNKU8Jiza2g", title:"Animating the Back Buffer"},
  12:{id:"5YhR2zAkQmo", title:"Platform-independent Sound Output"},
  57:{id:"nAFuhA8xqTk", title:"Spatially Partitioning Entities"},
  65:{id:"XfBTNH0nL4I", title:"Finishing the Simulation Region Change"},
  88:{id:"zbufcZ_JBbU", title:"Push Buffer Rendering"},
  140:{id:"UuqcgQxpfO8", title:"Implemented a Sound Mixer"},
  141:{id:"Yvv9nVqGC5w", title:"Streaming Large Audio in Chunks"},
  158:{id:"D5JG3XGPf8Y", title:"Tracking Asset Usage"},
  161:{id:"1LyHQVYlClw", title:"Finishing the General Purpose Allocator"},
  190:{id:"7jmDV_Hk42U", title:"Cleaning Up Debug Globals"},
  216:{id:"lPnPNaC-KJg", title:"On-demand Deallocation"},
  226:{id:"2X6A70ONyO0", title:"Handling Multiple Metagame Modes"},
  344:{id:"7oXRggHaP60", title:"Selective Memory Restoration"},
  346:{id:"XBft9E6NBDU", title:"Consolidating Memory Block Headers"},
  347:{id:"wuYRpxnE9R8", title:"Debugging Win32 Memory List Corruption"},
  474:{id:"R-_cK8jBNPE", title:"Removing the Transient State Concept"},
  497:{id:"IlLZyemvqB8", title:"Starting on Asset System Cleanup"},
  498:{id:"aQyYn_y2Tcg", title:"Finishing Asset System Cleanup"},
  507:{id:"N882oz3Kv2A", title:"LRU Texture Handle Reuse"},
  525:{id:"t81mqx7rf1k", title:"Cleaning Up Import Tag Grids"},
  526:{id:"sU56s8w878Q", title:"Single-Buffer Sound Streaming"},
  541:{id:"o7rKOhvNPjw", title:"Adding Call Sites to the Arena Display"},
  543:{id:"kWXQTOPy_1o", title:"Moving Unpacked Entities from the Sim Region to World"},
  544:{id:"6MN0Ks5VeSg", title:"Caching Unpacked Entities Across Frames"},
  545:{id:"0g79tWCv7x0", title:"Adding Ground Cover"},
  0:{id:"A2dxjOjWHxQ", title:"Handmade Hero - Announcement Trailer"},   /* not an episode: shown as "Trailer" */
  14:{id:"tcENxzeTjbI", title:"Platform-independent Game Memory"},
  34:{id:"IJYTwhqfKLg", title:"Tile Map Memory"},
  85:{id:"QhjuxnQyBwk", title:"Transient Ground Buffers"},
  131:{id:"6blXhvPIz5g", title:"Asynchronous Ground Chunk Composition"},
  157:{id:"MvDUe2evkHg", title:"Introduction to General Purpose Allocation"},
  160:{id:"MyGsWY6dezE", title:"Basic General Purpose Allocation"},
  341:{id:"lzdKgeovBN0", title:"Dynamically Growing Arenas"},
  342:{id:"7COUJ8eef6A", title:"Supporting Temporary Memory in Dynamic Arenas"},
  345:{id:"imxqyPgUIcM", title:"Protecting Memory Pages for Underflow Detection"},
  351:{id:"6mTkcOlaUUc", title:"Optimizing Multithreaded Simulation Regions"},
  112:{id:"qin-Eps3U_E", title:"A Mental Model of CPU Performance"},
  113:{id:"QdTqYhv8tL0", title:"Simple Performance Counters"},
  114:{id:"_vkI9BedvKA", title:"Preparing a Function for Optimization"},
  115:{id:"YnnTb0AQgYM", title:"SIMD Basics"},
  116:{id:"1CVmlnhgT3g", title:"Converting Math Operations to SIMD"},
  117:{id:"90eSF6jLzvQ", title:"Packing Pixels for the Framebuffer"},
  118:{id:"-_X0UYCGaVA", title:"Wide Unpacking and Masking"},
  119:{id:"NPDL1OENYio", title:"Counting Intrinsics"},
  120:{id:"-c-0s6KiPSw", title:"Measuring Port Usage with IACA"},
  121:{id:"kZlPYka1T0g", title:"Rendering in Tiles"},
  144:{id:"l3zbzEYRLJc", title:"SSE Mixer Pre and Post Loops"},
  145:{id:"W3rrlUEaW1E", title:"SSE Mixer Main Loop"},
  146:{id:"YlKPcSwXh54", title:"Accumulation vs. Explicit Calculation"},
  337:{id:"ucZLbYLTmd0", title:"Convenient SIMD for Particles"},
  431:{id:"ZnDtlj-_LYE", title:"SIMD Raycasting"},
  432:{id:"VvxxX9LxR9I", title:"Finishing the Main SIMD Raycasting Loop"},
  433:{id:"vohsUKjg9tU", title:"Optimizing Ray vs. AABB Intersections"},
  434:{id:"OlSYfj8VZi0", title:"Replacing the Pseudo-random Number Generator"},
  550:{id:"BzrMiEVa3gs", title:"SIMD Raycast Point and Normal Computations"},
  166:{id:"jIWa0AZz2Sk", title:"Adding Locks to the Asset Operations"},
  565:{id:"PinOVuuBSnM", title:"Reconstructing Multiple Lights"},
  590:{id:"cprFjrly3BU", title:"Starting Raycast Optimizations"},
  595:{id:"3vWqM96zT-w", title:"Sketching Out A K-d Tree Loop"},
  598:{id:"gHAH9h_WVyM", title:"Exploring Voxel Partitions for Raycasting"},
  599:{id:"HN5IP9q4pWE", title:"Implementing the Grid Raycast Postamble"},
  355:{id:"pqOlYhlfxSE", title:"Clearing Out Pending GitHub Bugs"},
  592:{id:"YTIz_eV_BsE", title:"Capturing the Entire Lighting Data"},
  597:{id:"OzoG0cuV5_A", title:"Basic Kd-tree Construction"},
  11:{id:"_4vnV2Eng7M", title:"The Basics of Platform API Design"},
  18:{id:"TPpn2fee77M", title:"Enforcing a Video Frame Rate"},
  122:{id:"qkugPXGeX58", title:"Introduction to Multithreading"},
  123:{id:"_olNhuuRYxo", title:"Interlocked Operations"},
  124:{id:"W_szrzjYuvs", title:"Memory Barriers and Semaphores"},
  125:{id:"ZAZV_PGlQ0s", title:"Abstracting the Work Queue"},
  126:{id:"0jfDwujUY4Y", title:"Circular FIFO Work Queue"},
  127:{id:"blcNbU70I9o", title:"Aligning Rendering Memory"},
  130:{id:"odlnqAsclFo", title:"Seamless Bilinear Tiling"},
  133:{id:"u0LjxqHmvkk", title:"Preliminary Asset Structuring"},
  159:{id:"ZrAoRHSTzMY", title:"Cleaning Up the Loaded Asset Infrastructure"},
  165:{id:"9_jVu7RfP88", title:"Fixing an Asset System Thread Bug"},
  178:{id:"oDZ-sh0cKoY", title:"Thread-safe Performance Counters"},
  181:{id:"s_qSvBp6nFw", title:"Log-based Performance Counters"},
  182:{id:"fNufyLQacDw", title:"Fast Thread ID Retrieval"},
  184:{id:"YP9oNMb_VIg", title:"Collating Debug Events"},
  228:{id:"4sdqC9V4P_g", title:"Waiting for Dependent Tasks on Metagame Mode Changes"},
  243:{id:"onEloWtN91Y", title:"Asynchronous Texture Downloads"},
  324:{id:"B5LcmXI1O6w", title:"Moving Away from Multiple OpenGL Contexts"},
  325:{id:"A2kCmouscjM", title:"Ticket Mutexes"},
  330:{id:"a346y2H9JcU", title:"Fixings Bugs from the Issue List"},
  343:{id:"MSDl5-akNLE", title:"Saving and Restoring Dynamically Allocated Memory Pages"},
  350:{id:"tWzslFE9Qvg", title:"Multithreaded World Simulation"},
  430:{id:"_S6xFy1Le-g", title:"Stratifying and Multithreading the Lighting"},
  435:{id:"sE4tUVaxiV0", title:"Removing the CRT from the Win32 Loader"},
  472:{id:"D3nI8x_pxpU", title:"Making a Simple Scene with the Separated Renderer"},
  583:{id:"WzXFlKj5G2o", title:"Streamlining the New Lighting Pipeline"}
};
const parseTime = s => s.split(":").reduce((a,x)=>a*60+(+x),0);
const fmtTime = t => { const h=Math.floor(t/3600), m=Math.floor(t%3600/60), s=t%60;
  return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(s).padStart(2,"0"); };

/* ---------- syntax highlighting + clickable symbols ---------- */
const KW = new Set("if else for while do return break continue switch case default struct enum typedef union static inline extern const sizeof void goto".split(" "));
const TY = new Set("int uint8 uint16 uint32 uint64 int8 int16 int32 int64 u8 u16 u32 u64 s32 s64 b32 b32x f32 r32 real32 real64 bool32 bool char float double umm memory_index __m128 __m128i f32 u32 f32_4x internal local_persist global_variable".split(" "));
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const DEFS = window.DEFS || {};

/* newest recorded definition of `name` that exists on or before `day` */
function versionOf(name, day){
  const d = DEFS[name]; if(!d) return null;
  let best = null; for(const v of d.versions){ if(v.day <= day) best = v; }
  return best;
}
/* "Arena" -> "memory_arena" for every `TYPE [*] Var` declaration in these lines */
function varTypes(lines, day){
  const map = {};
  const re = /\b([A-Za-z_]\w*)\b[\s*&]+([A-Za-z_]\w*)\b(?!\s*\()/g;
  for(const l of lines){
    const code = l.replace(/\/\/.*$/, ""); let m; re.lastIndex = 0;
    while((m = re.exec(code))){
      const T = m[1], V = m[2], d = DEFS[T];
      if(d && (d.kind === "struct" || d.kind === "typedef") && !(V in map) && !DEFS[V] && versionOf(T, day)) map[V] = T;
    }
  }
  return map;
}
/* defs_names.js says what each use of a name on one line means. Returns a function from a name
   to the entry for its next use: undefined = the ordinary box, null = none, "key" or {type} = that one */
function lineUses(names, line){
  const on = names && names["@lines"] && names["@lines"][line.trim()], count = {};
  return name => {
    if(!on || !Object.prototype.hasOwnProperty.call(on, name)) return undefined;
    const k = count[name] || 0, x = on[name][k]; count[name] = k + 1;
    return x === 0 ? undefined : x;
  };
}
function useAttrs(x, name, day){
  if(typeof x === "string") return ` data-n="${x}"`;
  return x && versionOf(x.type, day) ? ` data-n="${x.type}" data-v="${name}"` : "";
}
function symAttrs(name, ctx){
  const use = ctx.use ? ctx.use(name) : undefined;
  if(name === ctx.skip) return "";
  if(use !== undefined) return useAttrs(use, name, ctx.day);
  if(DEFS[name] && versionOf(name, ctx.day)) return ` data-n="${name}"`;
  const n = ctx.names && Object.prototype.hasOwnProperty.call(ctx.names, name) ? ctx.names[name] : null;   /* defs_names.js */
  if(n) return useAttrs(n, name, ctx.day);
  const T = ctx.vars[name];
  if(T && versionOf(T, ctx.day)) return ` data-n="${T}" data-v="${name}"`;
  return "";
}
function hl(line, ctx){
  ctx.use = lineUses(ctx.lines, line);
  const re = /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*")|(^\s*#\s*\w+)|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?f?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)/g;
  let out = "", last = 0, m;
  while((m = re.exec(line))){
    out += esc(line.slice(last, m.index)); last = re.lastIndex;
    if(m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if(m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if(m[3]) out += `<span class="p">${esc(m[3])}</span>`;
    else if(m[4]) out += `<span class="n">${esc(m[4])}</span>`;
    else {
      const name = m[5] || m[6];
      if(KW.has(name)) out += `<span class="k">${name}</span>`;
      else {
        const a = symAttrs(name, ctx);
        const base = m[5] ? "f" : TY.has(name) ? "t" : "";
        if(a) out += `<span class="${base} sym"${a}>${name}</span>`;
        else out += base ? `<span class="${base}">${name}</span>` : esc(name);
      }
    }
  }
  return out + esc(line.slice(last));
}
function parseRanges(spec){
  const set = new Set(); if(!spec) return set;
  spec.split(",").forEach(p=>{ const [a,b]=p.split("-").map(Number); for(let i=a;i<=(b||a);i++) set.add(i); });
  return set;
}
function codeBody(text, start, day, marks, skip, names){
  let lines = text.split("\n");
  const ind = Math.min(...lines.filter(l=>l.trim()).map(l=>l.match(/^ */)[0].length));
  if(ind>0 && isFinite(ind)) lines = lines.map(l=>l.slice(Math.min(ind, l.match(/^ */)[0].length)));
  /* an excerpt with per-use entries needs no other source for its variables */
  const own = names && names["@lines"];
  const ctx = {day, skip: skip||"", lines: names, vars: own ? {} : varTypes(lines, day), names: own ? null : (window.NAMES && NAMES["*"])};
  return lines.map((l,i)=>`<span class="ln${marks && marks.has(i+1)?" hl":""}"><i>${start+i}</i>${hl(l, ctx)||" "}</span>`).join("");
}
function renderInto(el, id, hlSpec){
  const sn = window.SNIPPETS[id]; if(!sn){ el.innerHTML=""; return; }
  el.dataset.day = sn.day;
  el.innerHTML = `<div class="chead"><span><b>${sn.file}</b></span><span>day ${sn.day} · line ${sn.start}</span></div>` +
                 `<code class="cbody">${codeBody(sn.text, sn.start, sn.day, parseRanges(hlSpec), null, window.NAMES && NAMES[id])}</code>`;
}
function defHtml(name, v, varName, day){
  if(v.doc){ /* hand-written note (intrinsics): not source code, so no file or day */
    const s = varName ? `<b>${varName}</b> : <b>${name}</b>` : `<b>${name}</b>`;
    const I = window.INTR;
    /* names written as code in the note open their own box, as of the day of the place the note was opened from */
    const doc = (I && I.has(name) ? v.doc.replace(/<table>.*?<\/table>/, "") : v.doc).replace(/<code>([^<]*)<\/code>/g, (m,c)=>
      "<code>" + c.replace(/(?<![A-Za-z0-9_&#;])([A-Za-z_]\w*)(?![A-Za-z0-9_])/g, (w,n)=> n!==name && DEFS[n] && versionOf(n, day) ? `<span class="sym" data-n="${n}">${n}</span>` : w) + "</code>");
    return `<div class="chead"><span>${s}<em>${DEFS[name].kind}</em></span><span>explanation</span></div><div class="idoc">${doc}</div>` + (I ? I.html(name) : "");
  }
  const kind = DEFS[name].kind;
  if(v.parts){ /* several definitions share the name: show each with its own place */
    return `<div class="chead"><span><b>${name}</b><em>${kind}</em></span><span>${v.parts.length} definitions${v.parts.every(p=>/^#(if|elif) COMPILER_\w+$|^#else \(of #if COMPILER_\w+\)$/.test(p.cond||"")) ? ", one per compiler" : ""} · as of day ${v.day}</span></div>` +
      v.parts.map(p=>`<div class="dpart">${p.file}:${p.start}${p.cond ? ` · <code>${esc(p.cond)}</code>` : ""}</div><code class="cbody">${codeBody(p.text, p.start, v.day, null, name)}</code>`).join("");
  }
  const shown = DEFS[name].label || name;
  const subject = varName ? `<b>${varName}</b> : <b>${name}</b>` : `<b>${shown}</b>`;
  return `<div class="chead"><span>${subject}<em>${kind}</em></span><span>${v.file}:${v.start} · as of day ${v.asof || v.day}</span></div>` +
         `<code class="cbody">${codeBody(v.text, v.start, v.asof || v.day, null, shown)}</code>`;
}
document.querySelectorAll("pre.code[data-snip]").forEach(el=>renderInto(el, el.dataset.snip, el.dataset.hl));
/* intrinsic and Windows names written as code in the running text get the same hover box as inside code blocks */
document.querySelectorAll("#article code").forEach(c=>{
  if(c.closest("pre, .viz") || c.children.length) return;
  const use = lineUses(window.NAMES && NAMES.text, c.textContent);
  const html = esc(c.textContent).replace(/(?<![A-Za-z0-9_])([A-Za-z_]\w*)(?![A-Za-z0-9_])/g, (m,n)=> {
    const u = use(n);
    if(u !== undefined){ const a = useAttrs(u, n, 9999); return a ? `<span class="sym"${a}>${n}</span>` : m; }
    if(DEFS[n]) return `<span class="sym" data-n="${n}">${n}</span>`;
    const x = window.NAMES && Object.prototype.hasOwnProperty.call(NAMES["*"], n) ? NAMES["*"][n] : null;
    if(typeof x === "string") return `<span class="sym" data-n="${x}">${n}</span>`;
    return x && DEFS[x.type] ? `<span class="sym" data-n="${x.type}" data-v="${n}">${n}</span>` : m;
  });
  if(html === esc(c.textContent)) return;
  c.innerHTML = html; c.classList.add("symhost"); c.dataset.day = 9999;   /* these notes are not tied to a day */
});

/* ---------- video: one pooled YouTube player ---------- */
const vcard=document.getElementById("vcard"), wire=document.getElementById("wire"),
      wpath=document.getElementById("wpath"), wdot=document.getElementById("wdot"),
      vstate=document.getElementById("vstate");
let player=null, playerReady=false, soundOK=false, pinned=false, activeEl=null, pending=null,
    showTimer=null, rafId=0, blockedTimer=null;

const tag = document.createElement("script"); tag.src="https://www.youtube.com/iframe_api"; document.head.appendChild(tag);

/* A small pool of YouTube players. One is visible (act); the others sit hidden and
   silently pre-load the moments nearest to the viewport, then pause. Hovering a tag
   whose moment is already buffered just swaps that player in. */
const NSLOTS = 4, slots = []; let act = null;
const vwrapEl = document.getElementById("vwrap");
window.onYouTubeIframeAPIReady = () => {
  for(let i=0;i<NSLOTS;i++){
    const div = document.createElement("div"); div.className="pslot";
    const host = document.createElement("div"); div.appendChild(host);
    vwrapEl.insertBefore(div, vstate);
    const s = {div, p:null, ready:false, vid:null, key:null, warming:false};
    s.p = new YT.Player(host, {
      width:"100%", height:"100%",
      playerVars:{playsinline:1, rel:0, modestbranding:1, controls:1, enablejsapi:1, origin:location.origin},
      events:{
        onReady:()=>{
          s.ready=true;
          if(!act){ act=s; s.div.classList.add("on"); player=s.p; playerReady=true; }
          if(pending){ const p=pending; pending=null; playMoment(p.id,p.t); }
          scheduleWarm();
        },
        onStateChange:e=>{
          if(e.data===YT.PlayerState.PLAYING){
            if(s.warming){ setTimeout(()=>{ if(s.warming){ s.warming=false; try{ s.p.pauseVideo(); }catch(_){} warmDone(); } }, 1800); }
            else if(s===act){ setState(""); clearTimeout(blockedTimer); applyQuality(); }
          }
        },
        onPlaybackQualityChange:e=>{ if(s===act) showActualQuality(e.data); }
      }
    });
    slots.push(s);
  }
};
function activate(s){
  if(act!==s){ if(act) act.div.classList.remove("on"); s.div.classList.add("on"); act=s; player=s.p; }
}

/* ---- background preloading ---- */
const preBox = document.getElementById("pre");
let preload = true; try{ const s=localStorage.getItem("hmhPreload"); if(s!==null) preload = s==="1"; }catch(_){}
preBox.checked = preload;
let warmBusy=false, warmT=null, warmGuard=null;
function scheduleWarm(){ clearTimeout(warmT); warmT=setTimeout(runWarm, 700); }
function warmDone(){ warmBusy=false; clearTimeout(warmGuard); scheduleWarm(); }
function runWarm(){
  if(!preload || warmBusy || vcard.classList.contains("show") || !slots.some(s=>s.ready)) return;
  const mid = innerHeight/2;
  const refs = [...document.querySelectorAll(".vref")].map(el=>{ const r=el.getBoundingClientRect(); return {el, d:Math.abs((r.top+r.bottom)/2-mid)}; }).sort((a,b)=>a.d-b.d);
  const want = [];
  for(const {el} of refs){
    const v=VIDEOS[+el.dataset.day]; if(!v) continue;
    const t=parseTime(el.dataset.t), key=v.id+"@"+t;
    if(!want.some(w=>w.key===key)) want.push({key,id:v.id,t});
    if(want.length>=NSLOTS-1) break;
  }
  const m = want.find(w=>!slots.some(s=>s.key===w.key)); if(!m) return;
  const victim = slots.find(s=>s.ready && s!==act && !s.key) ||
                 slots.find(s=>s.ready && s!==act && !want.some(w=>w.key===s.key));
  if(!victim) return;
  warmBusy=true; victim.warming=true; victim.vid=m.id; victim.key=m.key;
  try{ victim.p.mute(); victim.p.loadVideoById({videoId:m.id, startSeconds:m.t, suggestedQuality:QUALS[qIdx][1]}); }catch(_){}
  clearTimeout(warmGuard);
  warmGuard=setTimeout(()=>{ if(victim.warming){ victim.warming=false; victim.key=null; try{ victim.p.pauseVideo(); }catch(_){} } warmBusy=false; scheduleWarm(); }, 9000);
}
preBox.addEventListener("change",()=>{
  preload = preBox.checked;
  try{ localStorage.setItem("hmhPreload", preload?"1":"0"); }catch(_){}
  if(preload) scheduleWarm();
  else { clearTimeout(warmT); clearTimeout(warmGuard); warmBusy=false;
    slots.forEach(s=>{ if(s!==act && s.ready){ s.warming=false; s.key=null; try{ s.p.pauseVideo(); }catch(_){} } }); }
});
addEventListener("scroll",()=>{ if(preload) scheduleWarm(); }, {passive:true});

/* ---- quality: a preference we ask YouTube for; it has the last word ---- */
const CARD_PX = [640,640,854,1280,1920];
const QUALS = [["auto","default"],["360p","medium"],["480p","large"],["720p","hd720"],["1080p","hd1080"]];
const QNAME = {tiny:"144p",small:"240p",medium:"360p",large:"480p",hd720:"720p",hd1080:"1080p",hd1440:"1440p",highres:"2160p"};
const qSlider = document.getElementById("q"), qOut = document.getElementById("qout");
let qIdx = 3; try{ const s=localStorage.getItem("hmhQuality"); if(s!==null) qIdx=Math.max(0,Math.min(4,+s)); }catch(_){}
qSlider.value = qIdx;
function qLabel(){
  if(qIdx===0) return "auto (YouTube decides)";
  const full = CARD_PX[qIdx] / (window.devicePixelRatio || 1), got = cardW();
  return "ask for "+QUALS[qIdx][0] + (got < full-1 ? " · window too small for 1:1 ("+Math.round(got*(window.devicePixelRatio||1))+"px wide)" : " · 1:1 frame");
}
qOut.textContent = qLabel();
function showActualQuality(q){ const el=document.getElementById("vq"); el.textContent = QNAME[q] ? "▸ "+QNAME[q] : ""; }
function applyQuality(){
  if(!playerReady) return;
  const q = QUALS[qIdx][1];
  try{
    if(q==="default"){ player.setPlaybackQuality("default"); }
    else { player.setPlaybackQuality(q); }
    showActualQuality(player.getPlaybackQuality());
  }catch(_){}
}
qSlider.addEventListener("input",()=>{
  qIdx=+qSlider.value; qOut.textContent=qLabel();
  try{ localStorage.setItem("hmhQuality", String(qIdx)); }catch(_){}
  if(activeEl) placeCard(activeEl);
  applyQuality();
});
function setState(msg){ vstate.textContent=msg; vstate.classList.toggle("on", !!msg); }

function playMoment(id, t){
  if(!playerReady){ pending={id,t}; setState("loading player…"); return; }
  const key = id+"@"+t;
  /* a slot that already holds this moment wins; otherwise reuse an empty slot, then the current one */
  const s = slots.find(x=>x.ready && x.key===key) || slots.find(x=>x.ready && !x.key && !x.warming) || (act && act.ready ? act : slots.find(x=>x.ready));
  if(s.warming){ s.warming=false; if(warmBusy) warmDone(); }
  activate(s);
  if(soundOK){ player.unMute(); player.setVolume(85); } else { player.mute(); }
  if(s.vid===id){ player.seekTo(t,true); player.playVideo(); }
  else { player.loadVideoById({videoId:id, startSeconds:t, suggestedQuality:QUALS[qIdx][1]}); s.vid=id; }
  s.key = key;
  applyQuality();
  setState("buffering…");
  clearTimeout(blockedTimer);
  blockedTimer=setTimeout(()=>{ const s=player.getPlayerState(); if(s!==1 && s!==3) setState("autoplay blocked: click the tag"); }, 2500);
}

/* YouTube picks its quality from the player's size, so card width follows the slider */
/* one video pixel per screen pixel: 1080p = 1920 device pixels wide (fewer CSS px on a HiDPI screen);
   shrunk only when the window cannot hold that */
function cardW(){
  const want = CARD_PX[qIdx] / (window.devicePixelRatio || 1);
  const fitH = (innerHeight - 40 - 36) * 16/9;           /* leave room for the card's header */
  return Math.floor(Math.max(320, Math.min(want, innerWidth - 24, fitH)));
}
function placeCard(el){
  const r = el.getBoundingClientRect(), art = document.getElementById("article").getBoundingClientRect();
  /* the usual place: in the margin beside the text, fully on screen */
  let w = cardW(), h = Math.round(36 + (w-2)*9/16 + 2);   /* header + 16:9 frame, known before layout settles */
  let left = Math.max(12, Math.min(innerWidth - w - 12, art.right + 48));
  let top  = Math.max(8, Math.min(Math.max(56, r.top - 40), innerHeight - h - 12));
  /* no room for that without covering the tag (tablets, narrow windows): dock at the bottom of the window */
  const pad = 12, docked = left < r.right + pad && left + w > r.left - pad && top < r.bottom + pad && top + h > r.top - pad;
  if(docked){
    w = Math.floor(Math.max(280, Math.min(innerWidth - 24, 760, ((innerHeight * 0.46) - 38) * 16/9)));
    h = Math.round(36 + (w-2)*9/16 + 2);
    left = Math.round((innerWidth - w) / 2); top = innerHeight - h - 12;
  }
  vcard.classList.toggle("docked", docked);
  vcard.style.width = w+"px";
  /* give the player real pixel dimensions: YouTube sizes its stream choice from them */
  try{ if(playerReady) player.setSize(w-2, Math.round((w-2)*9/16)); }catch(_){}
  vcard.style.left = left+"px"; vcard.style.top = top+"px";
  return {docked, top};
}
function drawWire(){
  if(!activeEl || !vcard.classList.contains("show")){ return; }
  const a = activeEl.getBoundingClientRect(), c = vcard.getBoundingClientRect();
  /* leave the tag toward the card, whichever side the card ended up on */
  let x1, y1, x2, y2, d;
  const cy = Math.min(Math.max(a.top + a.height/2, c.top + 18), c.bottom - 18);
  if(vcard.classList.contains("docked") && c.top >= a.bottom){
    /* docked below: leave the tag downward, bow gently outward, land upright on the card */
    const mid = c.left + c.width/2;
    x1 = a.left + a.width/2; y1 = a.bottom;
    x2 = Math.min(Math.max(mid + (x1 - mid)*0.3, c.left + 40), c.right - 40); y2 = c.top;
    const dy = y2 - y1, s = (x1 < mid ? -1 : 1) * Math.min(80, dy*0.22);
    d = `M${x1},${y1} C${x1 + s},${y1 + dy*0.4} ${x2 + s*0.5},${y2 - dy*0.6} ${x2},${y2}`;
  }
  else   if(c.left >= a.right + 16){ x1=a.right; y1=a.top+a.height/2; x2=c.left; y2=Math.min(c.top+18, c.bottom-18); const k=Math.max(40,(x2-x1)/2); d=`M${x1},${y1} C${x1+k},${y1} ${x2-k},${y2} ${x2},${y2}`; }
  else if(c.right <= a.left - 16){ x1=a.left; y1=a.top+a.height/2; x2=c.right; y2=Math.min(c.top+18, c.bottom-18); const k=Math.max(40,(x1-x2)/2); d=`M${x1},${y1} C${x1-k},${y1} ${x2+k},${y2} ${x2},${y2}`; }
  else if(c.top >= a.bottom){ x1=a.left+a.width/2; y1=a.bottom; x2=Math.min(Math.max(x1, c.left+30), c.right-30); y2=c.top; const k=Math.max(30,(y2-y1)/2); d=`M${x1},${y1} C${x1},${y1+k} ${x2},${y2-k} ${x2},${y2}`; }
  else { x1=a.left+a.width/2; y1=a.top; x2=Math.min(Math.max(x1, c.left+30), c.right-30); y2=c.bottom; const k=Math.max(30,(y1-y2)/2); d=`M${x1},${y1} C${x1},${y1-k} ${x2},${y2+k} ${x2},${y2}`; }
  wpath.setAttribute("d", d);
  wdot.setAttribute("cx", x1); wdot.setAttribute("cy", y1);
  rafId = requestAnimationFrame(drawWire);
}
function showVideo(el){
  hideCode(true);
  const day=+el.dataset.day, v=VIDEOS[day]; if(!v) return;
  const t=parseTime(el.dataset.t);
  if(activeEl && activeEl!==el) activeEl.classList.remove("active");
  activeEl=el; el.classList.add("active");
  document.getElementById("vt").textContent = (day ? "Day "+day : "Trailer")+" · "+fmtTime(t);
  document.getElementById("vl").textContent = el.dataset.label || v.title;
  const yt = document.getElementById("vyt"); yt.href = `https://www.youtube.com/watch?v=${v.id}&t=${t}s`;
  vcard.classList.add("show"); wire.classList.add("show");
  const pos = placeCard(el);
  /* docked card would hide the tag: scroll the tag up above it and keep the card open */
  if(pos.docked){
    const a = el.getBoundingClientRect(), room = pos.top - 36;
    if(a.bottom > room){ pinned = true; scrollBy({top: a.bottom - room + Math.min(120, room*0.25), behavior:"smooth"}); }
  }
  cancelAnimationFrame(rafId); drawWire();
  playMoment(v.id, t);
}
function hideVideo(force){
  if(pinned && !force) return;
  pinned=false;
  clearTimeout(showTimer); clearTimeout(blockedTimer);
  vcard.classList.remove("show"); wire.classList.remove("show");
  if(activeEl){ activeEl.classList.remove("active"); activeEl=null; }
  cancelAnimationFrame(rafId);
  if(playerReady) try{ player.pauseVideo(); }catch(e){}
  setState(""); scheduleWarm();
}
/* close button, shown only when the card is docked (touch screens have no Escape key) */
{ const x = document.createElement("button"); x.type = "button"; x.className = "vclose"; x.textContent = "×";
  x.title = "Close video"; x.setAttribute("aria-label", "Close video");
  x.addEventListener("click", ()=>hideVideo(true)); document.getElementById("vhead").append(x); }
document.querySelectorAll(".vref").forEach(el=>{
  const day=+el.dataset.day, v=VIDEOS[day];
  if(v) el.href = `https://www.youtube.com/watch?v=${v.id}&t=${parseTime(el.dataset.t)}s`;
  el.addEventListener("mouseenter",()=>{ clearTimeout(showTimer); showTimer=setTimeout(()=>showVideo(el), 90); });
  el.addEventListener("mouseleave",()=>{ clearTimeout(showTimer); hideVideo(false); });
  el.addEventListener("focus",()=>showVideo(el)); el.addEventListener("blur",()=>hideVideo(false));
  el.addEventListener("click",e=>{ e.preventDefault(); soundOK=true; document.getElementById("banner").classList.add("off"); pinned=true; showVideo(el); });
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ hideVideo(true); hideCode(true); } });
document.addEventListener("pointerdown",e=>{
  if(!soundOK){ soundOK=true; document.getElementById("banner").classList.add("off");
    if(playerReady && vcard.classList.contains("show")){ player.unMute(); player.setVolume(85); } }
  if(pinned && !vcard.contains(e.target) && !(e.target.closest && e.target.closest(".vref"))) hideVideo(true);
}, true);

/* warm up: cue the first moment of whichever section is on screen, so the first hover is fast */
const cueObs = new IntersectionObserver(es=>{
  es.forEach(e=>{
    if(preload || !e.isIntersecting || !playerReady || vcard.classList.contains("show")) return;
    const first = e.target.nextElementSibling && e.target.nextElementSibling.querySelector(".vref") ||
                  (e.target.querySelector && e.target.querySelector(".vref"));
    const ref = first || null; if(!ref) return;
    const v = VIDEOS[+ref.dataset.day]; if(!v || act.vid===v.id) return;
    try{ player.mute(); player.cueVideoById({videoId:v.id, startSeconds:parseTime(ref.dataset.t), suggestedQuality:QUALS[qIdx][1]}); act.vid=v.id; act.key=null; }catch(_){}
  });
},{threshold:.6});
document.querySelectorAll("article h2").forEach(h=>cueObs.observe(h));

/* ---------- code popup (level 0) ---------- */
const cpop=document.getElementById("cpop"); let cTimer=null, cActive=null, cPinned=false;
let cPath=null, cRaf=0;   /* the line from the term to the box */
function showCode(el){
  hideVideo(true); closeDefs(1);
  if(cActive && cActive!==el) cActive.classList.remove("active");
  cActive=el; el.classList.add("active");
  renderInto(cpop, el.dataset.snip, el.dataset.hl);
  cpop.classList.add("show");
  placeCode(el);
  const first=cpop.querySelector(".ln.hl"); if(first) cpop.scrollTop = Math.max(0, first.offsetTop-60);
  cancelAnimationFrame(cRaf); drawCodeWire();
}
/* a curve from the term to the box, like the other boxes have; none if the box covers the term */
function drawCodeWire(){
  if(!cActive || !cpop.classList.contains("show")) return;
  if(!cPath){ cPath=document.createElementNS("http://www.w3.org/2000/svg","path"); wire2.appendChild(cPath); }
  const a=cActive.getBoundingClientRect(), c=cpop.getBoundingClientRect();
  const midX=x=>Math.min(Math.max(x, c.left+30), c.right-30);
  let p="", x1, y1, x2, y2, k;
  if(c.top >= a.bottom + 8){ x1=a.left+a.width/2; y1=a.bottom; x2=midX(x1); y2=c.top; k=(y2-y1)/2; p=`M${x1},${y1} C${x1},${y1+k} ${x2},${y2-k} ${x2},${y2}`; }
  else if(c.bottom <= a.top - 8){ x1=a.left+a.width/2; y1=a.top; x2=midX(x1); y2=c.bottom; k=(y1-y2)/2; p=`M${x1},${y1} C${x1},${y1-k} ${x2},${y2+k} ${x2},${y2}`; }
  else if(c.left >= a.right + 16){ x1=a.right; y1=a.top+a.height/2; x2=c.left; y2=Math.min(c.top+18, c.bottom-18); k=Math.max(40,(x2-x1)/2); p=`M${x1},${y1} C${x1+k},${y1} ${x2-k},${y2} ${x2},${y2}`; }
  else if(c.right <= a.left - 16){ x1=a.left; y1=a.top+a.height/2; x2=c.right; y2=Math.min(c.top+18, c.bottom-18); k=Math.max(40,(x1-x2)/2); p=`M${x1},${y1} C${x1-k},${y1} ${x2+k},${y2} ${x2},${y2}`; }
  cPath.setAttribute("d", p);
  cRaf=requestAnimationFrame(drawCodeWire);
}
function placeCode(el){
  const r=el.getBoundingClientRect(), w=cpop.offsetWidth, h=cpop.offsetHeight;
  let left=Math.max(16, Math.min(r.left, innerWidth-w-16));
  let top=r.bottom+34; if(top+h>innerHeight-12) top=Math.max(12, Math.min(r.top-h-34, innerHeight-h-12));
  cpop.style.left=left+"px"; cpop.style.top=top+"px";
}
function hideCode(force){
  if(cPinned && !force) return; cPinned=false;
  clearTimeout(cTimer); closeDefs(1);
  cancelAnimationFrame(cRaf); if(cPath) cPath.setAttribute("d","");
  cpop.classList.remove("show"); if(cActive){cActive.classList.remove("active"); cActive=null;}
}
document.querySelectorAll(".cref[data-snip]").forEach(el=>{
  el.addEventListener("mouseenter",()=>{ clearTimeout(cTimer); cTimer=setTimeout(()=>showCode(el),70); });
  el.addEventListener("click",()=>{ cPinned=true; showCode(el); });
});

/* ---------- definition popups (levels 1, 2, ...) with connector lines ---------- */
const wire2 = document.getElementById("wire2");
const dstack = [];            // dstack[level-1] = {el, owner, path, side}
let wireRaf2 = 0, hov = null, openT = null, pruneT = null;
let pinLevel = 0, pinHeldCode = false;   /* boxes 1..pinLevel were clicked and stay open */
const containerOf = el => el.closest(".dpop, #cpop, pre.code, .viz[data-day], code.symhost");
const levelOf = c => c.classList.contains("dpop") ? +c.dataset.level : 0;

function closeDefs(fromLevel){
  while(dstack.length >= fromLevel){
    const d = dstack.pop(); d.el.remove(); d.path.remove(); d.owner.classList.remove("symactive");
  }
  setPin(Math.min(pinLevel, dstack.length));
  if(!dstack.length) cancelAnimationFrame(wireRaf2);
}
function setPin(level){
  pinLevel = level;
  dstack.forEach((d,i)=>d.el.classList.toggle("pinned", i < level));
  if(!level) pinHeldCode = false;
}
function placeDef(d){
  d.el.style.maxWidth = "";
  const r = d.owner.getBoundingClientRect(), cr = containerOf(d.owner).getBoundingClientRect();
  let w = d.el.offsetWidth, h = d.el.offsetHeight; const gap = 44;
  /* zig-zag: beside the parent if there is room, else stepped below it, else left, else beyond
     everything already open; a candidate is only taken if it overlaps no open box */
  const used = [cpop.classList.contains("show") ? cpop.getBoundingClientRect() : null,
                ...dstack.slice(0, dstack.indexOf(d)).map(x=>x.el.getBoundingClientRect())].filter(Boolean);
  const hit = (L,T)=>used.some(u=>L < u.right+8 && L+w > u.left-8 && T < u.bottom+8 && T+h > u.top-8);
  const onScreen = (L,T)=>L >= 12 && L + w <= innerWidth - 12 && T >= 12 && T + h <= innerHeight - 12;
  const clampT = t=>Math.max(12, Math.min(t, innerHeight - h - 12));
  const clampL = x=>Math.max(12, Math.min(x, innerWidth - w - 12));
  const first = Math.min(cr.left, ...used.map(u=>u.left)), last = Math.max(cr.right, ...used.map(u=>u.right));
  const around = ()=>{ const top = clampT(Math.max(64, r.top - 24)); return [
    ["right", cr.right + gap, top],
    ["below", clampL(cr.left + 48), cr.bottom + gap],
    ["left",  cr.left - gap - w, top],
    ["above", clampL(cr.left + 48), cr.top - gap - h],
    ["left",  first - gap - w, top],
    ["right", last + gap, top]
  ]; };
  let pick = around().find(([,L,T])=>onScreen(L,T) && !hit(L,T));
  if(!pick){ /* a narrower box (long lines wrap) may still fit in the wider free strip */
    const room = Math.floor(Math.max(first, innerWidth - last) - gap - 14);
    if(used.length && room >= 380 && room < w){   /* the first box is never squeezed */
      d.el.style.maxWidth = room + "px"; w = d.el.offsetWidth; h = d.el.offsetHeight;
      pick = around().find(([,L,T])=>onScreen(L,T) && !hit(L,T));
      if(!pick){ d.el.style.maxWidth = ""; w = d.el.offsetWidth; h = d.el.offsetHeight; }
    }
  }
  if(!pick){ /* no free spot: hide as little of the open boxes as possible, and never the name itself */
    const covers = (L,T)=>L < r.right && L+w > r.left && T < r.bottom && T+h > r.top;
    const hidden = (L,T)=>used.reduce((a,u)=>a + Math.max(0, Math.min(L+w,u.right) - Math.max(L,u.left)) * Math.max(0, Math.min(T+h,u.bottom) - Math.max(T,u.top)), 0);
    const tries = [["right", r.right + gap, clampT(r.top - 24)], ["left", r.left - gap - w, clampT(r.top - 24)],
                   ["below", clampL(r.left - 40), r.bottom + 14], ["above", clampL(r.left - 40), r.top - 14 - h],
                   ["left", clampL(first - gap - w), clampT(r.top - 24)], ["right", clampL(last + gap), clampT(r.top - 24)]]
      .filter(([,L,T])=>onScreen(L,T) && !covers(L,T));
    for(const t of tries){ if(!pick || hidden(t[1],t[2]) < hidden(pick[1],pick[2])) pick = t; }
  }
  if(!pick) pick = ["below", clampL(cr.left + 48), clampT(cr.bottom + gap)];   /* too big for any side */
  const [side, left, top] = pick;
  d.el.style.left = left + "px"; d.el.style.top = top + "px"; d.side = side;
}
function drawWires(){
  for(const d of dstack){
    const r = d.owner.getBoundingClientRect(), c = d.el.getBoundingClientRect();
    let p, x1, y1, x2, y2, k;
    if(d.side === "right"){ x1=r.right; y1=r.top+r.height/2; x2=c.left; y2=c.top+18; k=Math.max(40,(x2-x1)/2); p=`M${x1},${y1} C${x1+k},${y1} ${x2-k},${y2} ${x2},${y2}`; }
    else if(d.side === "left"){ x1=r.left; y1=r.top+r.height/2; x2=c.right; y2=c.top+18; k=Math.max(40,(x1-x2)/2); p=`M${x1},${y1} C${x1-k},${y1} ${x2+k},${y2} ${x2},${y2}`; }
    else if(d.side === "below"){ x1=r.left+r.width/2; y1=r.bottom; x2=c.left+Math.min(40,c.width/2); y2=c.top; k=Math.max(30,(y2-y1)/2); p=`M${x1},${y1} C${x1},${y1+k} ${x2},${y2-k} ${x2},${y2}`; }
    else { x1=r.left+r.width/2; y1=r.top; x2=c.left+Math.min(40,c.width/2); y2=c.bottom; k=Math.max(30,(y1-y2)/2); p=`M${x1},${y1} C${x1},${y1-k} ${x2},${y2+k} ${x2},${y2}`; }
    d.path.setAttribute("d", p);
  }
  if(dstack.length) wireRaf2 = requestAnimationFrame(drawWires);
}
function openDef(sym){
  const cont = containerOf(sym); if(!cont) return;
  const level = levelOf(cont) + 1;
  if(dstack[level-1] && dstack[level-1].owner === sym) return;
  if(level <= pinLevel) return;            /* hovering never displaces a box that was clicked open */
  closeDefs(level);
  const name = sym.dataset.n, v = versionOf(name, +cont.dataset.day); if(!v) return;
  const el = document.createElement("div");
  const day = v.doc ? +cont.dataset.day : (v.asof || v.day);   /* a note has no day of its own */
  el.className = "dpop"; el.dataset.level = level; el.dataset.day = day; el.style.zIndex = 46 + level;
  el.innerHTML = defHtml(name, v, sym.dataset.v, day);
  document.body.appendChild(el);
  if(window.INTR) INTR.mount(el);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path"); wire2.appendChild(path);
  sym.classList.add("symactive");
  const d = {el, owner: sym, path, side: "right"}; dstack.push(d);
  placeDef(d);
  requestAnimationFrame(()=>el.classList.add("show"));
  cancelAnimationFrame(wireRaf2); drawWires();
}
/* which popup levels stay open for whatever the mouse is over */
function keepLevel(h){
  if(!h) return 0;
  if(h.classList.contains("dpop")) return +h.dataset.level;
  if(h.classList.contains("sym")){ const c = levelOf(containerOf(h)), d = dstack[c]; return (d && d.owner === h) ? c + 1 : c; }
  return 0;
}
document.addEventListener("mouseover", e=>{
  const t = e.target.closest ? e.target.closest(".sym, .dpop, #cpop, pre.code, .cref") : null;
  const inChain = e.target.closest && e.target.closest(".dpop, #cpop, .cref");
  if(inChain) clearTimeout(cTimer);
  else if(cActive && !cPinned){ clearTimeout(cTimer); cTimer = setTimeout(()=>hideCode(false), 350); }
  if(t === hov) return;
  hov = t; clearTimeout(openT); clearTimeout(pruneT);
  if(t && t.classList.contains("sym")) openT = setTimeout(()=>openDef(t), 110);
  const quick = t && (t.classList.contains("sym") || t.classList.contains("dpop"));
  pruneT = setTimeout(()=>closeDefs(Math.max(keepLevel(hov), pinLevel) + 1), quick ? 130 : 400);
});
/* click a name to keep its box (and the ones leading to it) open; click it again to let go,
   click elsewhere or press Escape to close. Clicking inside a box keeps that box too. */
document.addEventListener("click", e=>{
  if(!e.target.closest) return;
  const sym = e.target.closest(".sym"), box = e.target.closest(".dpop");
  if(sym){
    const cont = containerOf(sym); if(!cont) return;
    e.preventDefault(); e.stopPropagation();   /* a name in a diagram line must not also change the step */
    clearTimeout(openT); clearTimeout(pruneT);
    const level = levelOf(cont) + 1, open = dstack[level-1];
    if(open && open.owner === sym && pinLevel >= level){ setPin(level-1); return; }
    setPin(Math.min(pinLevel, level-1));
    openDef(sym);
    if(dstack[level-1] && dstack[level-1].owner === sym) setPin(level);
  }
  else if(box) setPin(Math.max(pinLevel, +box.dataset.level));
  else if(!e.target.closest("#cpop, .cref")){
    setPin(0); closeDefs(1); hideCode(true);   /* however the code window was kept open */
    return;
  }
  /* a kept box that started in the code window keeps that window open as well */
  if(!cPinned && pinLevel && dstack[0].owner.closest("#cpop")) cPinned = pinHeldCode = true;
}, true);

addEventListener("scroll",()=>{ closeDefs(pinLevel + 1); if(cActive && !cPinned) hideCode(true); }, {passive:true});
addEventListener("resize",()=>{ /* open boxes follow the window */
  if(activeEl) placeCard(activeEl);
  if(cActive) placeCode(cActive);
  dstack.forEach(placeDef);
  if(qBox) placeQ();
  qOut.textContent=qLabel(); });

/* ---------- community question popup: hover a Qn tag, box joined by a curve ---------- */
let qEl=null, qBox=null, qPath=null, qOpenT=null, qCloseT=null, qRaf=0;
function hideQ(){
  clearTimeout(qOpenT); clearTimeout(qCloseT); cancelAnimationFrame(qRaf);
  if(qBox){ qBox.remove(); qPath.remove(); qBox=qPath=qEl=null; }
}
function drawQ(){
  if(!qBox) return;
  const a=qEl.getBoundingClientRect(), c=qBox.getBoundingClientRect(), cy=a.top+a.height/2;
  let x1,y1,x2,y2,k,p;
  if(c.left >= a.right+16){ x1=a.right; y1=cy; x2=c.left; y2=c.top+18; k=Math.max(40,(x2-x1)/2); p=`M${x1},${y1} C${x1+k},${y1} ${x2-k},${y2} ${x2},${y2}`; }
  else { const below=c.top >= a.bottom; x1=a.left+a.width/2; y1=below?a.bottom:a.top; x2=Math.min(Math.max(x1,c.left+30),c.right-30); y2=below?c.top:c.bottom;
    k=(y2-y1)/2; p=`M${x1},${y1} C${x1},${y1+k} ${x2},${y2-k} ${x2},${y2}`; }
  qPath.setAttribute("d",p);
  qRaf=requestAnimationFrame(drawQ);
}
function showQ(a){
  if(qEl===a) return;
  const src=document.querySelector(a.dataset.q || a.getAttribute("href")); if(!src) return;
  hideQ(); hideVideo(true); hideCode(true);
  qEl=a; qBox=src.cloneNode(true); qBox.removeAttribute("id"); qBox.removeAttribute("hidden"); qBox.classList.add("qpop");
  document.body.appendChild(qBox);
  qPath=document.createElementNS("http://www.w3.org/2000/svg","path"); wire2.appendChild(qPath);
  placeQ();
  qBox.addEventListener("mouseenter",()=>clearTimeout(qCloseT));
  qBox.addEventListener("mouseleave",closeQSoon);
  drawQ();
}
function placeQ(){
  const a=qEl, r=a.getBoundingClientRect(), art=document.getElementById("article").getBoundingClientRect();
  const w=qBox.offsetWidth, h=qBox.offsetHeight, clampT=t=>Math.max(8,Math.min(t,innerHeight-h-12));
  let left=art.right+40, top=clampT(r.top-30);          /* margin beside the text if it fits */
  if(left+w > innerWidth-12){                            /* otherwise under or over the tag */
    left=Math.max(12,Math.min(r.left-w/2, innerWidth-w-12));
    top = r.bottom+34+h <= innerHeight-12 ? r.bottom+34 : clampT(r.top-34-h);
  }
  qBox.style.left=left+"px"; qBox.style.top=top+"px";
}
function closeQSoon(){ clearTimeout(qOpenT); clearTimeout(qCloseT); qCloseT=setTimeout(hideQ,300); }
document.querySelectorAll("a.fn, .qref").forEach(a=>{
  a.addEventListener("mouseenter",()=>{ clearTimeout(qCloseT); qOpenT=setTimeout(()=>showQ(a),90); });
  a.addEventListener("mouseleave",closeQSoon);
  a.addEventListener("focus",()=>showQ(a)); a.addEventListener("blur",closeQSoon);
  a.addEventListener("click",hideQ);                     /* click still jumps to the list */
});
addEventListener("scroll",hideQ,{passive:true});
document.addEventListener("keydown",e=>{ if(e.key==="Escape") hideQ(); });
document.querySelectorAll(".vref, .cref").forEach(el=>el.addEventListener("mouseenter",hideQ));

/* ---------- in-page jumps: a small "back" link at the destination ---------- */
(function(){
  let back=null, origin=null;
  const clear=()=>{ if(back){ back.remove(); back=null; } };
  document.addEventListener("click",e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a || a.classList.contains("backlink")) return;
    const id=decodeURIComponent(a.getAttribute("href").slice(1));
    const t=id && document.getElementById(id);
    if(!t) return;                                      /* href="#" (video tags) and dead anchors */
    clear();
    origin={y:scrollY, el:a.closest("#article") ? a : null};
    back=document.createElement("a");
    back.href="#"; back.className="backlink"; back.textContent="↩ back";
    back.title="Back to where you clicked the link";
    back.addEventListener("click",ev=>{
      ev.preventDefault();
      const o=origin; clear();
      history.replaceState(null,"",location.pathname+location.search);   /* drop the #target highlight */
      scrollTo({top:o.y});
      if(o.el){ o.el.classList.remove("backflash"); void o.el.offsetWidth; o.el.classList.add("backflash"); setTimeout(()=>o.el.classList.remove("backflash"),1700); }
    });
    if(/^H[1-6]$/.test(t.tagName)) t.append(back); else t.prepend(back);
  });
})();
