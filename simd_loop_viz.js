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
/* on a narrow screen the file name goes on a line of its own, so the status never wraps and the window below never jumps when it changes */
@media (max-width:640px){.flow.days .dstat{flex-direction:column;gap:2px}.flow.days .dstat span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.flow.days .dwrap{position:relative;overflow:hidden}
.flow.days .dmorph{position:absolute;inset:0;overflow:hidden;pointer-events:none;visibility:hidden;will-change:transform;border-top:1px solid var(--rule);font:var(--dfs,12.5px)/1.45 ui-monospace,Cascadia Code,Consolas,monospace}
.flow.days .dmorph .g{position:absolute;left:0;top:0;will-change:transform,opacity}
.flow.days .dmorph .g span{position:absolute;white-space:pre;border-radius:3px}
/* the wash behind new words is a block of plain boxes of its own, faded as a whole: no text is redrawn for it */
.flow.days .dmorph .g.hl span{color:transparent;background:var(--accent)}
.flow.days .dmorph .bar{position:absolute;left:0;top:0;width:3px;box-shadow:inset 3px 0 0 var(--accent);will-change:transform,opacity}
/* each change is its own scene, built and laid out ahead of time; scenes not in use skip layout and paint but keep it */
.flow.days .dmorph .scene{position:absolute;inset:0}
.flow.days .dmorph .scene.off{content-visibility:hidden}
.flow.days .dmorph .scene.warm{visibility:hidden}
.flow.days .dview.dprobe{position:absolute;left:0;top:0;width:100%;visibility:hidden;pointer-events:none}
.flow.days .dwrap.moving .dmorph{visibility:visible}
/* every day's code stays in the window; the days not shown take no room and skip layout and paint, but keep their layout.
   During a change all of them are hidden and a spacer of the right height keeps the scroll bar */
.flow.days .dview .cbody.off,.flow.days .dview .cbody.warm{height:0;padding:0;overflow:clip;visibility:hidden}
.flow.days .dview .cbody.off{content-visibility:hidden}
.flow.days .dview .dspace{display:none}
.flow.days .dwrap.moving .dspace{display:block}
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
`;
document.head.append(css);

host.classList.add("viz","flow","static","days"); host.dataset.day = 114;
host.innerHTML = `<div class="vtitle">The same loop, day by day</div>
  <div class="vbar"><button type="button" class="primary">▶ Play</button><button type="button">↺ Reset</button></div>
  <div class="lhint" style="font-size:11px;color:var(--muted);padding:12px 14px 0">Press Play, or drag the slider through the days. Click a stage, or one of its lines, to light it; click again to show everything.</div>
  <div class="dslide"><input type="range" min="0" max="${DAYS.length-1}" step="0.001" value="0" aria-label="Day"><div class="dticks">${DAYS.map(d=>`<button type="button">Day ${d}</button>`).join("")}</div></div>
  <div class="dchips">${STAGES.map((s,k)=>`<button type="button" class="dchip" aria-pressed="false">${NUM[k]} ${s}<small></small></button>`).join("")}</div>
  <div class="dstat"><span></span><span>handmade_render_group.cpp</span></div>
  <div class="dwrap"><div class="dview"><div class="dspace"></div></div><div class="dmorph" aria-hidden="true"></div><div class="dview dprobe" aria-hidden="true"><code class="cbody"></code></div></div>
  <div class="jsep"></div><div class="dsay"><div class="dhead"><span class="dnum">Day 114</span><span class="dstg"></span></div><div class="dtop"><div class="dstage"></div><div class="dday"></div></div><div class="dask"></div></div>`;
const range = host.querySelector("input"), ticks = [...host.querySelectorAll(".dticks button")], chips = [...host.querySelectorAll(".dchip")];
const view = host.querySelector(".dview"), spacer = view.querySelector(".dspace"), stat = host.querySelector(".dstat span");
let body = null;   /* the code of the day on show */
let day = 0, stage = 0, tween = 0;   /* the first stage starts lit, as a hint that the buttons light lines */

const lines = () => [...body.children];
const stageOf = (n, d=day) => RANGES[DAYS[d]].findIndex(rs => rs.some(([a,b]) => n>=a && n<=b));
/* the page's size buttons zoom the article: on-screen boxes come out scaled, while styles, the layer and the
   scroll positions work in the page's own units, so screen measurements are divided by the scale first */
/* the page's sizes are whole percents, so the ratio is rounded to that: the same exact factor for every day,
   or words that make the same move would come out a hair apart and no longer share a block */
const scale = el => el.offsetHeight ? Math.round(el.getBoundingClientRect().height / el.offsetHeight * 100) / 100 || 1 : 1;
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
  if(flash && headDay!==null && headDay!==d){ const c = wash(); [dnum, askBox.querySelector(".anum")].forEach(e=>{ if(e) flashEl(e, c, 900); }); }
  headDay = d;
}
/* paragraphs marked data-stage belong to one stage and show only while it is lit */
/* the questions go in a box of their own, right below the notes */
const askBox = host.querySelector(".dask");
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
/* no scroll bar in the text area: the whole box is as tall as its longest day and stage, so nothing below the
   window moves either; inside it the questions follow the notes directly, and any spare room is at the bottom */
function reserveText(){
  const keep = stage, box = host.querySelector(".dsay"); box.style.minHeight = "0px";
  let h = 0; const z = scale(box);
  for(let d=0; d<DAYS.length; d++){ for(stage=0; stage<STAGES.length; stage++){ fill(d); stageBox.innerHTML = stageText(d); h = Math.max(h, box.getBoundingClientRect().height); } }
  stage = keep; box.style.minHeight = Math.ceil(h/z)+"px"; told = ""; tell(day);
}
/* a short wash of the accent colour that fades out; started through the animation interface, so starting it
   again needs no layout pass (restarting a CSS animation by its class does) */
const wash = () => `color-mix(in srgb, ${getComputedStyle(host).getPropertyValue("--accent").trim()} 60%, transparent)`;
const flashEl = (e, c, ms) => e.animate([{backgroundColor:c}, {backgroundColor:"transparent"}], {duration:ms, easing:"ease-out"});
/* light the stage's lines of one day's code and dim the rest; returns the lit lines */
function classify(code){
  const lit = [];
  for(const el of code.children){ const on = stage!==null && +el.dataset.s===stage; if(on) lit.push(el); el.classList.toggle("lit", on); el.classList.toggle("dim", stage!==null && !on); }
  return lit;
}
let litFor;
function paint(flash){
  const ls = lines(), on = classify(body), lit = on.length;
  if(flash && stage!==null){ const c = wash(); on.forEach(el=>flashEl(el, c, 700)); }
  if(litFor!==stage){ litFor = stage; warmed.clear(); warmed.add(day); }   /* the other days get the new lighting, and their layout again, while the browser is idle */
  tell(day);
  chips.forEach((c,k)=>{ c.setAttribute("aria-pressed", stage===k?"true":"false"); c.querySelector("small").textContent = STATE[k][day]; });
  stat.textContent = stage===null ? `day ${DAYS[day]} · ${ls.length} lines` : `day ${DAYS[day]} · ${STAGES[stage].toLowerCase()}: ${lit} of ${ls.length} lines`;
}
let tweening = false;
function scrollSmooth(to){
  cancelAnimationFrame(tween); tweening = true;
  const from = view.scrollTop, goal = Math.max(0, Math.min(to, view.scrollHeight - view.clientHeight)), t0 = performance.now();
  const step = now => { const p = Math.min(1,(now-t0)/450), e = p<.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2; view.scrollTop = from+(goal-from)*e;
    if(p<1) tween = requestAnimationFrame(step); else { tweening = false; soon(); } };
  tween = requestAnimationFrame(step);
}
function toStage(){
  const el = lines()[mainRange(day)[0] - DAYCODE[DAYS[day]].start];
  if(el) scrollSmooth(el.offsetTop - 8);
}
/* On a wide screen the code window is as tall as the longest stage other than Arithmetic, which is left to
   scroll; on a short screen it stops at what the screen allows. One height for every stage and day. */
function mainRange(d, k=stage){ return [...RANGES[DAYS[d]][k]].sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))[0]; }
/* The height depends only on the width and the page size, not on the stage, so it is worked out again only
   when one of those changes; the longest stage is kept with the measurements it comes from */
let need = 0;
function fit(){
  if(wrap.clientWidth <= 640){ host.style.removeProperty("--dh"); return; }
  if(!need) DAYS.forEach((num, d)=>{ const s = DAYCODE[num].start, ls = measure(d).lines;
    STAGES.forEach((name, k)=>{ if(name==="Arithmetic") return; const [a,b] = mainRange(d,k); need = Math.max(need, ls[b-s].y + ls[b-s].h - ls[a-s].y + 16); }); });
  const above = view.getBoundingClientRect().top - host.getBoundingClientRect().top;
  host.style.setProperty("--dh", Math.max(360, Math.min(Math.ceil(need), (innerHeight - above - 70)/scale(view)))+"px");
}
/* each day's code is built once and stays in the window, laid out ahead of time while the browser is idle;
   showing another day only switches which one is visible */
const codes = [], warmed = new Set();
const off = el => { el.classList.add("off"); el.setAttribute("aria-hidden", "true"); };
const warmUp = el => { el.classList.replace("off", "warm"); void el.offsetHeight; el.classList.replace("warm", "off"); };   /* lay it out once, then hide it with its layout kept */
function codeEl(i){
  if(codes[i]) return codes[i];
  const d = DAYS[i], c = DAYCODE[d], k = keys(c.text), raw = c.text.split("\n"), el = document.createElement("code");
  el.className = "cbody"; off(el);
  el.innerHTML = codeBody(c.text, c.start, d, null, null, null, {file:"handmade_render_group.cpp"});
  [...el.children].forEach((ln,j)=>{ ln.classList.toggle("blank", !raw[j].trim()); const s = stageOf(c.start+j, i); ln.dataset.k = k[j]; ln.dataset.s = s; if(s>=0) ln.classList.add("in"); });
  view.append(el); return codes[i] = el;
}
function render(){
  const el = codeEl(day);
  if(body && body!==el) off(body);
  el.classList.remove("off", "warm"); el.removeAttribute("aria-hidden"); body = el; warmed.add(day);
  host.dataset.day = DAYS[day];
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
  const o = code.getBoundingClientRect(), z = scale(code), range = document.createRange(), color = new Map();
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
        words.push({t:m[0], x:(r.left-o.left)/z, y:(r.top-o.top)/z, color:color.get(el)[0], style:color.get(el)[1], num});
      }
    }
    return {key:k[i], text:raw[i].trim(), stage:stageOf(c.start+i, d), y:ln.offsetTop, h:ln.offsetHeight, words};
  });
  return measured[d] = {lines:list, height:code.offsetHeight};
}
/* where each day is scrolled to: the lit stage near the top, otherwise the same statement stays where it is */
function scrollFor(d, from, top = scrolls[from] || 0){
  const m = measure(d), max = Math.max(0, m.height - view.clientHeight);
  let y = 0;
  const first = stage!==null && m.lines[mainRange(d)[0] - DAYCODE[DAYS[d]].start];
  if(first) y = first.y - 8;
  else if(from!==undefined){
    const a = measure(from), at = new Map(m.lines.map(l=>[l.key,l]));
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
/* the change from day a to day a+1, with the window scrolled to sa on the first and sb on the second */
function build(a, sa, sb){
  const b = a+1, A = measure(a), B = measure(b), H = view.clientHeight, seen = y => y>-40 && y<H+20;
  const dim = l => stage===null || l.stage===stage ? 1 : .2, lit = l => stage!==null && l.stage===stage;
  const el = document.createElement("div"); el.className = "scene off";
  /* words that make the same move (same shift, same fade) share one block: a whole unchanged stretch of code
     is one element, drawn once and then only moved, instead of hundreds of words redrawn every frame */
  const bars = [], groups = new Map(), frag = document.createDocumentFragment();
  const put = (w, from, to, kind) => {
    const at = from || to, dx = from && to ? to.x-from.x : 0, dy = from && to ? to.y-from.y : 0;
    const key = [kind, from ? from.o : "", to ? to.o : "", dx.toFixed(2), dy.toFixed(2)].join("|");
    let g = groups.get(key);
    if(!g){ g = {e:document.createElement("span"), from, to, kind}; g.e.className = "g";
      if(kind==="in"){ g.h = document.createElement("span"); g.h.className = "g hl"; frag.append(g.h); }   /* the wash, just under its words */
      groups.set(key, g); frag.append(g.e); }
    const base = g.from || g.to, left = (at.x - base.x) + "px", top = (at.y - base.y) + "px", e = document.createElement("span");
    e.textContent = w.t; e.style.color = w.color; e.style.fontStyle = w.style; if(w.num) e.className = "num";
    e.style.left = left; e.style.top = top;
    g.e.append(e);
    if(g.h && !w.num){ const h = document.createElement("span"); h.textContent = w.t; h.style.fontStyle = w.style; h.style.left = left; h.style.top = top; g.h.append(h); }
  };
  const bar = (from, to) => { const e = document.createElement("div"); e.className = "bar"; e.style.height = (from||to).h + "px"; el.append(e); bars.push({e, from, to}); };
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
  el.append(frag);   /* the bars first, under the words */
  return {a, el, words:[...groups.values()], bars};
}
/* scenes are kept by everything they depend on; the two next to the day on show are built while the browser is idle */
const scenes = new Map();
const sceneKey = (a, sa, sb) => [a, stage, sa, sb, view.clientHeight, wrap.clientWidth].join("|");
function sceneFor(a, sa, sb){
  const k = sceneKey(a, sa, sb); let s = scenes.get(k);
  if(!s){ layer.style.right = (view.offsetWidth - view.clientWidth) + "px"; s = build(a, sa, sb); scenes.set(k, s); layer.append(s.el); }
  return s;
}
function dropScenes(keep){ for(const [k,s] of scenes) if(s!==scene && !(keep && keep.has(s))){ s.el.remove(); scenes.delete(k); } }
function frame(p){
  const out = 1-span(p,0,.5), go = span(p,.1,.8), come = span(p,.3,.9), glow = Math.sin(Math.PI*clamp((p-.3)/.7));
  scene.words.forEach(g=>{
    const {e,from,to,kind} = g; let x, y, o;
    if(kind==="move"){ x = from.x+(to.x-from.x)*go; y = from.y+(to.y-from.y)*go; o = from.o+(to.o-from.o)*go; }
    else if(kind==="out"){ x = from.x; y = from.y; o = from.o*out; }
    else { x = to.x; y = to.y + 6*(1-come); o = to.o*come; }
    const tr = `translate(${x}px,${y}px)`;   /* write only what changed: most blocks sit still for part of the change */
    if(e._tr!==tr){ e._tr = tr; e.style.transform = tr; if(g.h) g.h.style.transform = tr; }
    if(e._o!==o){ e._o = o; e.style.opacity = o; }
    if(g.h){ const h = Math.round(45*glow*to.o)/100*o; if(g.h._o!==h){ g.h._o = h; g.h.style.opacity = h; } }   /* up to 45% of the accent, faded with its words */
  });
  scene.bars.forEach(({e,from,to})=>{
    const f = from || to, t = to || from, tr = `translateY(${f.y+(t.y-f.y)*go}px)`, o = from && to ? 1 : from ? out : come;
    if(e._tr!==tr){ e._tr = tr; e.style.transform = tr; }
    if(e._o!==o){ e._o = o; e.style.opacity = o; }
  });
}
function show(t){   /* draw position T */
  T = Math.max(0, Math.min(DAYS.length-1, t));
  const a = Math.min(DAYS.length-2, Math.floor(T)), p = T-a, near = Math.round(T);
  range.value = T;
  if(Math.abs(T-near) < .002){
    if(scrolls[near]===undefined) scrolls[near] = scrollFor(near, day);
    const was = wrap.classList.contains("moving");
    /* the window leaves its moving state before the code comes back, so the code is styled and laid out once */
    if(day!==near || was){ wrap.classList.remove("moving"); day = near; render(); paint(false); view.scrollTop = scrolls[near]; view.scrollLeft = 0; }
    if(scene){ scene.el.classList.add("off"); scene = null; }
    if(was) soon();
    return;
  }
  if(!wrap.classList.contains("moving")){
    scrolls = {[day]: view.scrollTop}; view.scrollLeft = 0; scene = null;
    off(body); wrap.classList.add("moving");   /* the code is hidden while moving; a spacer keeps the scroll bar */
  }
  if(!scene || scene.a!==a){
    const b = a+1;
    if(scrolls[a]===undefined) scrolls[a] = scrollFor(a, scrolls[b]!==undefined ? b : undefined);
    if(scrolls[b]===undefined) scrolls[b] = scrollFor(b, a);
    if(scene) scene.el.classList.add("off");
    scene = sceneFor(a, scrolls[a], scrolls[b]); scene.el.classList.remove("off", "warm");
  }
  frame(p);
  /* the spacer takes the height and place between the two days, so the scroll bar glides with them */
  const q = span(p,.1,.8);
  spacer.style.height = (measure(a).height + (measure(a+1).height - measure(a).height)*q) + "px";
  view.scrollTop = scrolls[a] + (scrolls[a+1] - scrolls[a])*q;
  if(Math.round(T)!==+host.dataset.shown){ host.dataset.shown = Math.round(T); tell(Math.round(T)); ticks.forEach((x,i)=>x.classList.toggle("cur", i===Math.round(T))); chips.forEach((c,k)=>c.querySelector("small").textContent = STATE[k][Math.round(T)]); stat.textContent = `day ${DAYS[a]} → day ${DAYS[a+1]}`; }
}
function glide(to, ms){   /* move T to a whole day */
  cancelAnimationFrame(anim); cancelAnimationFrame(pending); pending = 0;
  return new Promise(done=>{
    const from = T, t0 = performance.now(), dur = ms || 1500*Math.max(.3, Math.sqrt(Math.abs(to-from)));
    const tick = now => { const u = clamp((now-t0)/dur); show(from+(to-from)*(Math.abs(to-from)>1 ? ease(u) : u)); if(u<1) anim = requestAnimationFrame(tick); else done(true); };
    anim = requestAnimationFrame(tick);
  });
}
function settle(){ cancelAnimationFrame(anim); if(wrap.classList.contains("moving")) show(Math.round(T)); }

function pick(k){
  stop(); settle();
  stage = stage===k ? null : k; scrolls = {}; paint(true);
  if(stage!==null) toStage(); else soon();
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
  stage = 0; scrolls = {}; show(0); paint(false); view.scrollTop = scrollFor(0); view.scrollLeft = 0; soon();
};
/* a finger can send several slider events per screen refresh: draw only the latest, once per frame */
let want = 0, pending = 0;
range.oninput = ()=>{ want = +range.value; stop(); if(!pending) pending = requestAnimationFrame(()=>{ pending = 0; show(want); }); };
range.onchange = ()=>{ cancelAnimationFrame(pending); pending = 0; show(+range.value); glide(Math.round(+range.value), 600); };
ticks.forEach((t,i)=>t.onclick = ()=>{ stop(); glide(i); });
chips.forEach((c,k)=>c.onclick = ()=>pick(k));
view.onclick = ev=>{
  if(ev.target.closest(".sym")) return;
  const el = ev.target.closest(".ln"); if(!el || !body.contains(el)) return;
  const s = +el.dataset.s;
  stop(); settle();
  stage = (s<0 || s===stage) ? null : s; scrolls = {}; paint(stage!==null); if(stage!==null) toStage(); else soon();
};
/* measurements, scenes and laid-out days hold for one width and page size; a change of either starts them again */
function remeasure(){ measured = {}; need = 0; scrolls = {}; dropScenes(); warmed.clear(); warmed.add(day); }
let wide = 0, zoomWas = 0;
new ResizeObserver(()=>{ if(wrap.clientWidth===wide) return; wide = wrap.clientWidth; settle(); remeasure(); reserveText(); fit(); if(stage!==null) toStage(); soon(); }).observe(wrap);
addEventListener("resize", ()=>{
  const z = scale(view);
  if(Math.abs(z - zoomWas) > .001){ zoomWas = z; settle(); remeasure(); fit(); if(stage!==null) toStage(); soon(); return; }   /* the A− / A+ buttons */
  /* only the window's height changed (on a phone, also when the address bar slides in or out while the page scrolls):
     the height limit is worked out again from the kept measurements, and nothing else unless it changed */
  const dh = host.style.getPropertyValue("--dh"); fit();
  if(host.style.getPropertyValue("--dh")!==dh){ settle(); if(stage!==null) toStage(); soon(); }
});
if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>{ remeasure(); soon(); });
/* While the browser is idle, one piece at a time: measure the days, lay out each day's code, and build the changes
   to the neighbouring days from where the window is now, so neither the first drag nor any arrival waits for them */
const idle = window.requestIdleCallback || (f=>setTimeout(f, 200));
let preparing = false, calm = 0;
const soon = () => { clearTimeout(calm); calm = setTimeout(prepare, 250); };
function prepare(){
  if(preparing) return; preparing = true;
  const next = ()=>{
    if(wrap.classList.contains("moving") || tweening){ preparing = false; return; }   /* started again when the window comes to rest */
    const d = DAYS.findIndex((_,i)=>!measured[i]); if(d>=0){ measure(d); idle(next); return; }
    const c = DAYS.findIndex((_,i)=>!warmed.has(i)); if(c>=0){ warmed.add(c); const el = codeEl(c); classify(el); warmUp(el); idle(next); return; }
    const top = view.scrollTop, wanted = [];
    if(day < DAYS.length-1) wanted.push([day, top, scrollFor(day+1, day, top)]);
    if(day > 0) wanted.push([day-1, scrollFor(day-1, day, top), top]);
    const todo = wanted.find(([a,sa,sb])=>!scenes.has(sceneKey(a,sa,sb)));
    if(todo){ warmUp(sceneFor(...todo).el); idle(next); return; }
    dropScenes(new Set(wanted.map(([a,sa,sb])=>scenes.get(sceneKey(a,sa,sb)))));
    preparing = false;
  };
  idle(next);
}
view.addEventListener("scroll", ()=>{ if(!wrap.classList.contains("moving") && !tweening) soon(); }, {passive:true});
new IntersectionObserver((es, ob)=>{ if(es.some(e=>e.isIntersecting)){ ob.disconnect(); prepare(); } }, {rootMargin:"600px"}).observe(host);
render(); paint(false); zoomWas = scale(view);
})();
