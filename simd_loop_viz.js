/* One code window for the pixel loop. A slider moves through the days, a stage button lights that stage's lines. */
(function(){
"use strict";
const host = document.querySelector('[data-viz="code115"]');
if(!host || !window.DAYCODE || typeof codeBody !== "function") return;
const DAYS = [114,115,116,117,118];
const STAGES = ["U and V","Edge test","Fetch texels","Unpack channels","Arithmetic","Pack and store"];
const NUM = ["1","2","3","3","4–7","8"];
const STATE = [["one","loop","wide","wide","wide"],["one","loop","loop","loop","wide"],["one","loop","loop","loop","loop"],["one","loop","loop","loop","wide"],["one","loop","wide","wide","wide"],["one","loop","loop","wide","wide"]];
/* line numbers of each stage in each day's file, read from the source */
const RANGES = {
  114: [[[556,560]], [[562,565]], [[569,586]], [[588,606]], [[608,671]], [[673,683]]],
  115: [[[596,600]], [[602,606]], [[608,625]], [[627,645]], [[647,651],[659,719]], [[721,725],[732,738]]],
  116: [[[599,608]], [[614,618]], [[620,637]], [[639,657]], [[659,663],[667,723]], [[725,741]]],
  117: [[[600,609]], [[615,619]], [[621,638]], [[640,658]], [[660,664],[668,728]], [[730,751]]],
  118: [[[569,578]], [[580,583]], [[589,620]], [[623,642]], [[587,587],[644,710]], [[712,736]]]
};
const css = document.createElement("style");
css.textContent = `
.flow.days .jsep{height:1px;background:var(--rule)}
.flow.days .dsay{display:flow-root;box-sizing:border-box;padding:4px 14px 6px;font-size:13px;line-height:1.6}
.flow.days .dsay p{margin:8px 0}
.flow.days .dsay .asked{margin:12px 0 6px;padding:.5em .9em;border:1px solid var(--rule);border-radius:8px;background:none;font-size:inherit}
.flow.days .dhead{font:12px ui-monospace,Consolas,monospace;color:var(--muted);padding-top:8px}
.flow.days .dhead .dnum{color:var(--fg);font-weight:700;padding:1px 4px;margin-left:-4px;border-radius:3px}
.flow.days .dhead .dnum.flash,.flow.days .anum.flash{animation:dflash .9s ease-out}
.flow.days .anum{padding:1px 3px;margin:0 -3px;border-radius:3px}
.flow.days .dsay .asked ul{margin:6px 0 0;padding-left:18px}.flow.days .dsay .asked li{margin:4px 0}
.flow.days .dstage p{border-left:3px solid var(--accent);padding-left:10px}
.flow.days .dslide{padding:12px 14px 0}
.flow.days .dslide input{width:100%;margin:0;accent-color:var(--accent);cursor:pointer}
.flow.days .dticks{display:flex;justify-content:space-between}
.flow.days .dticks button{font:600 11px ui-monospace,Consolas,monospace;color:var(--muted);background:none;border:0;padding:4px 0;cursor:pointer}
.flow.days .dticks button.cur{color:var(--accent)}
.flow.days .dchips{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;padding:10px 17px 0}
@media (max-width:640px){.flow.days .dchips{grid-template-columns:repeat(3,minmax(0,1fr))}}
.flow.days .dchip{font:11px/1.35 ui-monospace,Consolas,monospace;color:var(--fg);background:none;border:1px dashed color-mix(in srgb,var(--fg) 30%,transparent);border-radius:5px;padding:6px 3px;cursor:pointer;transition:border-color .2s,outline-color .2s,transform .12s;outline:2px solid transparent;outline-offset:1px}
.flow.days .dchip small{display:block;font-size:10px;color:var(--muted)}
.flow.days .dchip:hover{border-style:solid}
.flow.days .dchip:active{transform:scale(.95)}
.flow.days .dchip[aria-pressed="true"]{border:1px solid var(--accent);outline-color:var(--accent);font-weight:700}
.flow.days .dstat{font:11px ui-monospace,Consolas,monospace;color:var(--muted);padding:10px 14px 6px;display:flex;justify-content:space-between;gap:10px}
.flow.days .dwrap{position:relative;overflow:hidden}
.flow.days .dmorph{position:absolute;inset:0;overflow:hidden;pointer-events:none;display:none;will-change:transform;border-top:1px solid var(--rule);font:var(--dfs,12.5px)/1.45 ui-monospace,Cascadia Code,Consolas,monospace}
.flow.days .dmorph span{position:absolute;left:0;top:0;white-space:pre;border-radius:3px}
.flow.days .dmorph .bar{position:absolute;left:0;top:0;width:3px;box-shadow:inset 3px 0 0 var(--accent)}
.flow.days .dview.dprobe{position:absolute;left:0;top:0;width:100%;visibility:hidden;pointer-events:none}
.flow.days .dwrap.moving .dmorph{display:block}
/* during a change only the code is hidden: the scroll bar stays */
.flow.days .dwrap.moving > .dview:not(.dprobe) .cbody{visibility:hidden;overflow:hidden;padding:0}
.flow.days .dview{position:relative;height:var(--dh, min(34em,70vh));overflow-x:hidden;overflow-y:scroll;border-top:1px solid var(--rule);color:var(--code-fg);font:var(--dfs,12.5px)/1.45 ui-monospace,Cascadia Code,Consolas,monospace}
.flow.days .dview .cbody{width:100%;font:inherit;box-sizing:border-box}
/* long lines wrap under their own start, so nothing needs a sideways scroll bar */
.flow.days .dview .ln{white-space:pre-wrap;overflow-wrap:anywhere;padding-left:60px;text-indent:-60px}
.flow.days .dview .ln i{text-indent:0}
.flow.days .dview .ln{cursor:default;transition:opacity .35s ease,background-color .35s ease,transform .5s ease;box-shadow:inset 0 0 0 0 var(--accent)}
.flow.days .dview .ln.in{cursor:pointer}
.flow.days .dview .ln.blank{line-height:.6}
.flow.days .dview .ln.dim{opacity:.2}
.flow.days .dview .ln.lit{box-shadow:inset 3px 0 0 var(--accent)}
.flow.days .dview .ln.flash{animation:dflash .7s ease-out}
@keyframes dflash{0%{background-color:color-mix(in srgb,var(--accent) 60%,transparent)}100%{background-color:transparent}}`;
document.head.append(css);

host.classList.add("viz","flow","static","days"); host.dataset.day = 114;
host.innerHTML = `<div class="vtitle">The same loop, day by day</div>
  <div class="vbar"><button type="button" class="primary">▶ Play</button><button type="button">↺ Reset</button></div>
  <div class="lhint" style="font-size:11px;color:var(--muted);padding:12px 14px 0">Press Play, or drag the slider through the days. Click a stage, or one of its lines, to light it; click again to show everything.</div>
  <div class="dslide"><input type="range" min="0" max="${DAYS.length-1}" step="0.001" value="0" aria-label="Day"><div class="dticks">${DAYS.map(d=>`<button type="button">Day ${d}</button>`).join("")}</div></div>
  <div class="dchips">${STAGES.map((s,k)=>`<button type="button" class="dchip" aria-pressed="false">${NUM[k]} ${s}<small></small></button>`).join("")}</div>
  <div class="dstat"><span></span><span>handmade_render_group.cpp</span></div>
  <div class="dwrap"><div class="dview"><code class="cbody"></code></div><div class="dmorph" aria-hidden="true"></div><div class="dview dprobe" aria-hidden="true"><code class="cbody"></code></div></div>
  <div class="jsep"></div><div class="dsay"><div class="dhead"><span class="dnum">Day 114</span><span class="dstg"></span></div><div class="dtop"><div class="dstage"></div><div class="dday"></div></div><div class="dask"></div></div>`;
const range = host.querySelector("input"), ticks = [...host.querySelectorAll(".dticks button")], chips = [...host.querySelectorAll(".dchip")];
const view = host.querySelector(".dview"), body = view.querySelector("code"), stat = host.querySelector(".dstat span");
let day = 0, stage = 0, tween = 0;   /* the first stage starts lit, as a hint that the buttons light lines */

const lines = () => [...body.children];
const stageOf = (n, d=day) => RANGES[DAYS[d]].findIndex(rs => rs.some(([a,b]) => n>=a && n<=b));
/* the same statement keeps its identity across days: by the variable it assigns, else by its text */
function keys(text){
  const seen = {};
  return text.split("\n").map(l=>{
    const t = l.trim(), m = t.match(/^(?:(?:real32|__m128i?|uint32|int32|bool|v2)\s+\*?)?(?:Mi?\((\w+), I\)|\*\(Pixel \+ I\)|\*(Pixel)|(\w+)(?:\[I\])?)\s*=[^=]/);
    const decl = t.match(/^(?:real32|__m128i?)\s+(\w+)\[4\];/);   /* an array declared on its own counts as that variable's first line */
    const k = m ? "=" + (m[1]||m[2]||m[3]||"Pixel") : decl ? "=" + decl[1] : t;
    seen[k] = (seen[k]||0) + 1;
    return k + "#" + seen[k];
  });
}
/* under the rule: what the day did, then what the lit stage looks like on that day */
const dayBox = host.querySelector(".dday"), stageBox = host.querySelector(".dstage");
let told = "";
const dayText = d => document.getElementById("daytext-"+DAYS[d]).innerHTML;
const stageText = d => stage===null ? "" : `<p>${window.JSTAGE ? JSTAGE(stage,d) : ""}</p>`;
/* the day and stage stay in one place above the text; the day number flashes when it changes, like a changed line of code */
const dnum = host.querySelector(".dnum"), dstg = host.querySelector(".dstg");
let headDay = null;
function head(d, flash){
  dnum.textContent = "Day " + DAYS[d]; dstg.textContent = stage===null ? "" : " · " + STAGES[stage];
  if(flash && headDay!==null && headDay!==d) [dnum, askBox.querySelector(".anum")].forEach(e=>{ if(!e) return; e.classList.remove("flash"); void e.offsetWidth; e.classList.add("flash"); });
  headDay = d;
}
/* paragraphs marked data-stage belong to one stage and show only while it is lit */
/* the questions go in a box of their own below the notes; the notes keep the height of their tallest day and stage, so the questions always start at the same place */
const askBox = host.querySelector(".dask"), topBox = host.querySelector(".dtop");
const fill = d => { dayBox.innerHTML = dayText(d); const later = document.getElementById("daytext-later").content.cloneNode(true); const q = dayBox.querySelector(".asked");
  dayBox.append(later); askBox.replaceChildren(); if(q) askBox.append(q);   /* the later changes sit above the questions */
  const qb = q && q.querySelector("b"); if(qb) qb.innerHTML = qb.innerHTML.replace(/day (\d+)/, 'day <span class="dnum anum">$1</span>');
  dayBox.querySelectorAll("[data-stage]").forEach(p=>p.hidden = +p.dataset.stage!==stage); };
function tell(d){
  const id = d+":"+stage; if(told===id) return; told = id;
  fill(d); stageBox.innerHTML = stageText(d); head(d, true);
  if(window.wireVrefs) window.wireVrefs(host.querySelector(".dsay"));
  [dayBox, stageBox, askBox].forEach(e=>e.animate([{opacity:0},{opacity:1}], {duration:450, easing:"ease"}));
}
/* no scroll bar in the text area: it is as tall as its longest day and stage, so nothing below the window moves either */
function reserveText(){
  const keep = stage, box = host.querySelector(".dsay"); box.style.minHeight = topBox.style.minHeight = "0px";
  let h = 0, a = 0;
  for(let d=0; d<DAYS.length; d++){ for(stage=0; stage<STAGES.length; stage++){ fill(d); stageBox.innerHTML = stageText(d); h = Math.max(h, topBox.getBoundingClientRect().height); a = Math.max(a, askBox.getBoundingClientRect().height); } }
  topBox.style.minHeight = Math.ceil(h)+"px";
  stage = keep; box.style.minHeight = Math.ceil(box.getBoundingClientRect().height - askBox.getBoundingClientRect().height + a)+"px"; told = ""; tell(day);
}
function paint(flash){
  lines().forEach(el=>{
    const s = +el.dataset.s, on = stage!==null && s===stage;
    el.classList.toggle("lit", on); el.classList.toggle("dim", stage!==null && !on);
    el.classList.remove("flash"); if(on && flash){ void el.offsetWidth; el.classList.add("flash"); }
  });
  tell(day);
  chips.forEach((c,k)=>{ c.setAttribute("aria-pressed", stage===k?"true":"false"); c.querySelector("small").textContent = STATE[k][day]; });
  const all = lines().length, lit = lines().filter(el=>el.classList.contains("lit")).length;
  stat.textContent = stage===null ? `day ${DAYS[day]} · ${all} lines` : `day ${DAYS[day]} · ${STAGES[stage].toLowerCase()}: ${lit} of ${all} lines`;
}
function scrollSmooth(to){
  cancelAnimationFrame(tween);
  const from = view.scrollTop, goal = Math.max(0, Math.min(to, view.scrollHeight - view.clientHeight)), t0 = performance.now();
  const step = now => { const p = Math.min(1,(now-t0)/450), e = p<.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2; view.scrollTop = from+(goal-from)*e; if(p<1) tween = requestAnimationFrame(step); };
  tween = requestAnimationFrame(step);
}
function toStage(){
  const el = lines()[mainRange(day)[0] - DAYCODE[DAYS[day]].start];
  if(el) scrollSmooth(el.offsetTop - 8);
}
/* On a wide screen the code window is as tall as the longest stage other than Arithmetic, which is left to
   scroll; on a short screen it stops at what the screen allows. One height for every stage and day. */
function mainRange(d, k=stage){ return [...RANGES[DAYS[d]][k]].sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))[0]; }
function fit(){
  measured = {}; scrolls = {};
  if(wrap.clientWidth <= 640){ host.style.removeProperty("--dh"); return; }
  let need = 0;
  DAYS.forEach((num, d)=>{ const s = DAYCODE[num].start, ls = measure(d).lines;
    STAGES.forEach((name, k)=>{ if(name==="Arithmetic") return; const [a,b] = mainRange(d,k); need = Math.max(need, ls[b-s].y + ls[b-s].h - ls[a-s].y + 16); }); });
  const above = view.getBoundingClientRect().top - host.getBoundingClientRect().top;
  host.style.setProperty("--dh", Math.max(360, Math.min(Math.ceil(need), innerHeight - above - 70))+"px");
  measured = {};
}
function render(){
  const d = DAYS[day], c = DAYCODE[d], k = keys(c.text);
  body.innerHTML = codeBody(c.text, c.start, d, null, null, null, {file:"handmade_render_group.cpp"});
  lines().forEach((el,i)=>{ el.classList.toggle("blank", !c.text.split("\n")[i].trim()); const s = stageOf(c.start+i);el.dataset.k = k[i]; el.dataset.s = s; if(s>=0) el.classList.add("in"); });
  host.dataset.day = d;
  ticks.forEach((t,i)=>t.classList.toggle("cur", i===day));
}
/* ---- the change between two days, drawn as one continuous position T (0 = day 114, 4 = day 118).
   On a whole number the real code shows. In between, every word is its own element: words on both days
   travel to their new place, words only on the old day fade out, words only on the new day fade in, lit. ---- */
const wrap = host.querySelector(".dwrap"), layer = host.querySelector(".dmorph"), probe = host.querySelector(".dprobe");
let T = 0, scene = null, measured = {}, scrolls = {}, anim = 0;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x<.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2;
const span = (p,a,b) => ease(clamp((p-a)/(b-a)));

function measure(d){   /* every word of a day's code, with its place and colour */
  if(measured[d]) return measured[d];
  const c = DAYCODE[DAYS[d]], k = keys(c.text), code = probe.firstChild;
  code.innerHTML = codeBody(c.text, c.start, DAYS[d], null, null, null, {file:"handmade_render_group.cpp"});
  const o = code.getBoundingClientRect(), range = document.createRange(), color = new Map();
  const raw = c.text.split("\n"); [...code.children].forEach((ln,i)=>ln.classList.toggle("blank", !raw[i].trim()));
  const list = [...code.children].map((ln,i)=>{
    const words = [], it = document.createTreeWalker(ln, NodeFilter.SHOW_TEXT);
    for(let node; (node = it.nextNode()); ){
      const el = node.parentElement;
      if(!color.has(el)){ const s = getComputedStyle(el); color.set(el, [s.color, s.fontStyle]); }
      const num = el.tagName==="I";
      for(const m of node.data.matchAll(/\w+|[^\w\s]+/g)){
        range.setStart(node, m.index); range.setEnd(node, m.index+m[0].length);
        const r = range.getBoundingClientRect();
        words.push({t:m[0], x:r.left-o.left, y:r.top-o.top, color:color.get(el)[0], style:color.get(el)[1], num});
      }
    }
    return {key:k[i], text:raw[i].trim(), stage:stageOf(c.start+i, d), y:ln.offsetTop, h:ln.offsetHeight, words};
  });
  return measured[d] = {lines:list, height:code.offsetHeight};
}
/* where each day is scrolled to: the lit stage near the top, otherwise the same statement stays where it is */
function scrollFor(d, from){
  const m = measure(d), max = Math.max(0, m.height - view.clientHeight);
  let y = 0;
  const first = stage!==null && m.lines[mainRange(d)[0] - DAYCODE[DAYS[d]].start];
  if(first) y = first.y - 8;
  else if(from!==undefined){
    const a = measure(from), top = scrolls[from] || 0, at = new Map(m.lines.map(l=>[l.key,l]));
    const l = a.lines.find(l=>l.y>=top && at.has(l.key));
    y = l ? at.get(l.key).y - (l.y - top) : top;
  }
  return Math.max(0, Math.min(y, max));
}
function common(a, b){   /* longest run of words the two lines share, in order */
  const n = a.length, m = b.length, L = Array.from({length:n+1}, ()=>new Array(m+1).fill(0)), pairs = [];
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) L[i][j] = a[i].t===b[j].t ? L[i+1][j+1]+1 : Math.max(L[i+1][j], L[i][j+1]);
  for(let i=0,j=0;i<n && j<m;){ if(a[i].t===b[j].t && L[i][j]===L[i+1][j+1]+1){ pairs.push([i,j]); i++; j++; } else if(L[i+1][j]>=L[i][j+1]) i++; else j++; }
  return pairs;
}
function pairLines(A, B){   /* identical lines in order first (they only move); the rest by the statement they assign */
  const a = A.lines, b = B.lines, n = a.length, m = b.length, L = Array.from({length:n+1}, ()=>new Uint16Array(m+1)), map = new Map(), taken = new Set();
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) L[i][j] = a[i].text===b[j].text ? L[i+1][j+1]+1 : Math.max(L[i+1][j], L[i][j+1]);
  for(let i=0,j=0;i<n && j<m;){ if(a[i].text===b[j].text && L[i][j]===L[i+1][j+1]+1){ map.set(a[i], b[j]); taken.add(b[j]); i++; j++; } else if(L[i+1][j]>=L[i][j+1]) i++; else j++; }
  const rest = new Map(); b.forEach(l=>{ if(!taken.has(l)){ const k = l.key.replace(/#\d+$/,""); if(!rest.has(k)) rest.set(k, []); rest.get(k).push(l); } });
  a.forEach(l=>{ if(map.has(l)) return; const q = rest.get(l.key.replace(/#\d+$/,"")); if(q && q.length) map.set(l, q.shift()); });
  return map;
}
function build(a){
  const b = a+1, A = measure(a), B = measure(b);
  if(scrolls[a]===undefined) scrolls[a] = scrollFor(a, scrolls[b]!==undefined ? b : undefined);
  if(scrolls[b]===undefined) scrolls[b] = scrollFor(b, a);
  const sa = scrolls[a], sb = scrolls[b], H = view.clientHeight, seen = y => y>-40 && y<H+20;
  const dim = l => stage===null || l.stage===stage ? 1 : .2, lit = l => stage!==null && l.stage===stage;
  layer.style.right = (view.offsetWidth - view.clientWidth) + "px";
  layer.replaceChildren();
  const bars = [], words = [], frag = document.createDocumentFragment();
  const put = (w, from, to, kind) => {
    const e = document.createElement("span"); e.textContent = w.t; e.style.color = w.color; e.style.fontStyle = w.style;
    if(w.num) e.className = "num";
    frag.append(e); words.push({e, from, to, kind});
  };
  const bar = (from, to) => { const e = document.createElement("div"); e.className = "bar"; layer.append(e); bars.push({e, from, to}); };
  const inB = pairLines(A, B), used = new Set();
  A.lines.forEach(l=>{
    const n = inB.get(l), y0 = l.y - sa;
    if(!n){
      if(seen(y0)){ l.words.forEach(w=>put(w, {x:w.x, y:w.y-sa, o:dim(l)}, null, "out")); if(lit(l)) bar({y:y0, h:l.h}, null); }
      return;
    }
    used.add(n);
    const y1 = n.y - sb; if(!seen(y0) && !seen(y1)) return;
    const pairs = common(l.words, n.words), ka = new Set(pairs.map(p=>p[0])), kb = new Set(pairs.map(p=>p[1]));
    pairs.forEach(([i,j])=>put(n.words[j], {x:l.words[i].x, y:l.words[i].y-sa, o:dim(l)}, {x:n.words[j].x, y:n.words[j].y-sb, o:dim(n)}, "move"));
    l.words.forEach((w,i)=>{ if(!ka.has(i)) put(w, {x:w.x, y:w.y-sa, o:dim(l)}, null, "out"); });
    n.words.forEach((w,j)=>{ if(!kb.has(j)) put(w, null, {x:w.x, y:w.y-sb, o:dim(n)}, "in"); });
    if(lit(l) || lit(n)) bar(lit(l) ? {y:y0, h:l.h} : null, lit(n) ? {y:y1, h:n.h} : null);
  });
  B.lines.forEach(n=>{
    const y1 = n.y - sb; if(used.has(n) || !seen(y1)) return;
    n.words.forEach(w=>put(w, null, {x:w.x, y:w.y-sb, o:dim(n)}, "in")); if(lit(n)) bar(null, {y:y1, h:n.h});
  });
  layer.append(frag);
  scene = {a, words, bars};
}
function frame(p){
  const out = 1-span(p,0,.5), go = span(p,.1,.8), come = span(p,.3,.9), glow = Math.sin(Math.PI*clamp((p-.3)/.7));
  scene.words.forEach(({e,from,to,kind})=>{
    let x, y, o;
    if(kind==="move"){ x = from.x+(to.x-from.x)*go; y = from.y+(to.y-from.y)*go; o = from.o+(to.o-from.o)*go; }
    else if(kind==="out"){ x = from.x; y = from.y; o = from.o*out; }
    else { x = to.x; y = to.y + 6*(1-come); o = to.o*come; if(!e.classList.contains("num")){ const g = Math.round(45*glow*to.o); if(e._g!==g){ e._g = g; e.style.backgroundColor = `color-mix(in srgb, var(--accent) ${g}%, transparent)`; } } }
    const tr = `translate(${x}px,${y}px)`;   /* write only what changed: most words sit still for part of the change */
    if(e._tr!==tr){ e._tr = tr; e.style.transform = tr; }
    if(e._o!==o){ e._o = o; e.style.opacity = o; }
  });
  scene.bars.forEach(({e,from,to})=>{
    const f = from || to, t = to || from;
    e.style.transform = `translateY(${f.y+(t.y-f.y)*go}px)`; e.style.height = f.h+"px";
    e.style.opacity = from && to ? 1 : from ? out : come;
  });
}
function show(t){   /* draw position T */
  T = Math.max(0, Math.min(DAYS.length-1, t));
  const a = Math.min(DAYS.length-2, Math.floor(T)), p = T-a, near = Math.round(T);
  range.value = T;
  if(Math.abs(T-near) < .002){
    if(scrolls[near]===undefined) scrolls[near] = scrollFor(near, day);
    if(day!==near || wrap.classList.contains("moving")){ body.style.height = ""; day = near; render(); paint(false); view.scrollTop = scrolls[near]; view.scrollLeft = 0; }
    wrap.classList.remove("moving"); body.style.height = ""; layer.replaceChildren(); scene = null; return;
  }
  if(!wrap.classList.contains("moving")){ scrolls = {[day]: view.scrollTop}; view.scrollLeft = 0; wrap.classList.add("moving"); scene = null; }
  if(!scene || scene.a!==a) build(a);
  frame(p);
  /* the hidden code takes the height and place between the two days, so the scroll bar glides with them */
  const q = span(p,.1,.8);
  body.style.height = (measure(a).height + (measure(a+1).height - measure(a).height)*q) + "px";
  view.scrollTop = scrolls[a] + (scrolls[a+1] - scrolls[a])*q;
  if(Math.round(T)!==+host.dataset.shown){ host.dataset.shown = Math.round(T); tell(Math.round(T)); ticks.forEach((x,i)=>x.classList.toggle("cur", i===Math.round(T))); chips.forEach((c,k)=>c.querySelector("small").textContent = STATE[k][Math.round(T)]); stat.textContent = `day ${DAYS[a]} → day ${DAYS[a+1]}`; }
}
function glide(to, ms){   /* move T to a whole day */
  cancelAnimationFrame(anim);
  return new Promise(done=>{
    const from = T, t0 = performance.now(), dur = ms || 1500*Math.max(.3, Math.sqrt(Math.abs(to-from)));
    const tick = now => { const u = clamp((now-t0)/dur); show(from+(to-from)*(Math.abs(to-from)>1 ? ease(u) : u)); if(u<1) anim = requestAnimationFrame(tick); else done(true); };
    anim = requestAnimationFrame(tick);
  });
}
function settle(){ cancelAnimationFrame(anim); if(wrap.classList.contains("moving")) show(Math.round(T)); }

function pick(k){
  stop(); settle();
  stage = stage===k ? null : k; fit(); paint(true);
  if(stage!==null) toStage();
}
/* Play walks the days on its own, once; the slider and the day labels take over */
const play = host.querySelector(".vbar button"), reset = host.querySelectorAll(".vbar button")[1];
let playing = 0;
const stop = ()=>{ playing++; cancelAnimationFrame(anim); play.textContent = "▶ Play"; playingNow = false; };
let playingNow = false;
play.onclick = async ()=>{
  if(playingNow){ stop(); settle(); return; }
  const my = ++playing; playingNow = true; play.textContent = "❚❚ Pause";
  if(T>=DAYS.length-1) await glide(0);
  for(let d = Math.floor(T)+1; d<DAYS.length && my===playing; d++){
    await new Promise(r=>setTimeout(r,900)); if(my!==playing) return;
    await glide(d, 1700);
  }
  if(my===playing) stop();
};
reset.onclick = ()=>{   /* back to how the window opens: day 114, the first stage lit and in view */
  stop(); settle(); cancelAnimationFrame(tween);
  stage = 0; scrolls = {}; show(0); paint(false); view.scrollTop = scrollFor(0); view.scrollLeft = 0;
};
range.oninput = ()=>{ const v = +range.value; stop(); show(v); };
range.onchange = ()=>glide(Math.round(+range.value), 600);
ticks.forEach((t,i)=>t.onclick = ()=>{ stop(); glide(i); });
chips.forEach((c,k)=>c.onclick = ()=>pick(k));
body.onclick = ev=>{
  if(ev.target.closest(".sym")) return;
  const el = ev.target.closest(".ln"); if(!el) return;
  const s = +el.dataset.s;
  stop(); settle();
  stage = (s<0 || s===stage) ? null : s; fit(); paint(stage!==null); if(stage!==null) toStage();
};
let wide = 0;
new ResizeObserver(()=>{ if(wrap.clientWidth===wide) return; wide = wrap.clientWidth; measured = {}; scrolls = {}; settle(); premeasure(); reserveText(); fit(); if(stage!==null) toStage(); }).observe(wrap);
addEventListener("resize", ()=>{ settle(); fit(); if(stage!==null) toStage(); });
if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>{ measured = {}; premeasure(); });
/* measure the days ahead of time, one per idle moment, so the first drag does not wait for it */
function premeasure(){
  const idle = window.requestIdleCallback || (f=>setTimeout(f, 200));
  const next = ()=>{ const d = DAYS.findIndex((_,i)=>!measured[i]); if(d<0 || wrap.classList.contains("moving")) return; measure(d); idle(next); };
  idle(next);
}
new IntersectionObserver((es, ob)=>{ if(es.some(e=>e.isIntersecting)){ ob.disconnect(); premeasure(); } }, {rootMargin:"600px"}).observe(host);
render(); paint(false);
})();
