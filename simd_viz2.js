/* Diagrams for the SIMD page, on one fixed layout.
   Every register has one place in one panel, for the whole walkthrough. Stepping only fills in places that
   were empty; lanes keep their colour and column. Lines connect each new lane to the lanes it was made from,
   and hovering or tapping a lane traces it back to the start. Every value is computed from the instruction
   definitions below, not typed in. */
(function(){
"use strict";
const el = (tag, cls, html) => { const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e; };
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const hex2 = n => (n & 255).toString(16).toUpperCase().padStart(2,"0");
const NS = "http://www.w3.org/2000/svg";
const symWrap = html => html.replace(/(?<![A-Za-z0-9_])(_mm\w+)(?![A-Za-z0-9_])/g, (m,n)=> window.DEFS && DEFS[n] ? `<span class="f sym" data-n="${n}">${n}</span>` : m);
/* names in code: a variable, parameter or macro opens a box with its declaration, copied from that day's source (defs_simd_loop.js) */
function varWrap(html, day){
  const J = window.JVARS; if(!J || !day || !window.DEFS) return html;
  const order = [day,118,116,115,114].filter((d,k,a)=>J[d] && a.indexOf(d)===k);
  return html.split(/(<[^>]+>)/).map(seg=> seg[0]==="<" ? seg : seg.replace(/(&\w+;)|(?<![A-Za-z0-9_])([A-Za-z_]\w*)(?![A-Za-z0-9_])/g, (m,ent,n)=>{
    if(ent || n.startsWith("_mm")) return m;
    for(const d of order){
      const e = J[d][n]; if(!e) continue;
      const file = e[2] || "handmade_render_group.cpp", key = `~${n}~${d}~${file}~${e[0]}`;
      if(!DEFS[key] || (DEFS[key].versions[0].text||"").length < e[1].length) DEFS[key] = {kind: e[2] ? "field" : /^#define/.test(e[1]) ? "macro" : /^DrawRectangle/.test(e[1]) ? "parameter" : /^for/.test(e[1]) ? "loop variable" : "variable", label:n,
        versions:[{day:0, asof:d, file, start:e[0], text:e[1]}]};
      return `<span class="sym" data-n="${key}">${n}</span>`;
    }
    return DEFS[n] && /^(?:v2|V2i|Inner|Square|loaded_bitmap|Assert)$/.test(n) ? `<span class="sym" data-n="${n}">${n}</span>` : m;
  })).join("");
}
const codeWrap = (html, day) => symWrap(varWrap(html, day));

const style = el("style", "", `
.flow{position:relative}
.flow .fstage.stack{row-gap:22px}
.flow .fstage{position:relative;display:grid;gap:30px;overflow-x:auto;overflow-y:hidden;padding:6px 14px 8px;min-width:0}
.flow .vlist{padding:12px 14px 0;margin-bottom:0}
.flow .fpanel{min-width:0}
.flow .fpt{font:11px ui-monospace,Consolas,monospace;color:var(--muted);margin:0 0 4px var(--nw)}
.flow .fhead,.flow .frow{display:grid;grid-template-columns:var(--nw) 1fr;gap:6px;align-items:center;margin:3px 0}
.flow .fhead .fl{font:10px ui-monospace,Consolas,monospace;color:var(--muted);text-align:center}
.flow .fn{font:11px ui-monospace,Consolas,monospace;color:var(--muted);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.flow .fn.rd{color:var(--read);font-weight:700}.flow .fn.wr{color:var(--accent);font-weight:700}
.flow .fl{display:grid;gap:3px}
.flow .lane{min-height:30px;font-size:12.5px}
.flow[style*="--cell"] .lane{min-height:var(--cell)}
.flow .lane.px{padding:2px;gap:1px}
.flow .lane.px s{font-size:10.5px;padding:4px 0}
.flow .lane.ghost{border-style:dashed;color:transparent;background:transparent}
.flow .lane.ghost s{visibility:hidden}
.flow .lane.rd{border:2px dashed var(--read)}
.flow .lane.wr{border:2px solid var(--accent)}
.flow .lane.clip{outline:2px solid var(--accent);outline-offset:-3px}
.flow .lane.me{outline:2px solid var(--fg);outline-offset:-1px;font-weight:700}
.flow .lane.hot{outline:2px solid var(--accent);outline-offset:-1px;font-weight:700}
.flow .lane.dim{opacity:.3}
.flow .lane{transition:opacity .12s}
.flow svg.fl-lines{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}
.flow .fl-lines path{fill:none;stroke:var(--accent);stroke-linecap:round}
.flow .fsay{min-height:3.2em;margin:8px 0 2px;padding:0 14px}
.flow .fside{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:22px;align-items:start}
@media (max-width:760px){.flow .fside{grid-template-columns:minmax(0,1fr)}}
.flow .lane:has(small){flex-direction:column;justify-content:center;gap:1px}
.flow.static .frow{grid-template-columns:minmax(0,1fr);gap:3px;margin:8px 0}
.flow.static .fn{text-align:left}
.flow.static .lane{min-width:0;padding:0;min-height:clamp(26px,7vw,38px);font-size:clamp(9.5px,2.9vw,12.5px)}
.flow.layout .lhint,.flow.adds .lhint{font-size:11px;color:var(--muted);padding:12px 14px 0;line-height:1.5}
.flow.layout .lrow{padding:16px 14px 0}
.flow.layout .lname,.flow.adds .lname{font:700 11.5px ui-monospace,Consolas,monospace;color:var(--fg)}
.flow.layout .jcode,.flow.adds .jcode{font:12.5px/1.6 ui-monospace,Cascadia Code,Consolas,monospace;color:var(--code-fg);padding:2px 0 8px;overflow-wrap:anywhere;white-space:pre-wrap}
.flow.layout .lmem{display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:clamp(2px,.7vw,5px);padding:0 3px}
.flow.layout .mc{font:clamp(9.5px,2.6vw,11px) ui-monospace,Consolas,monospace;text-align:center;padding:8px 0;border-radius:5px;color:#fff}
.flow.layout .mc.r{background:#b83d31}.flow.layout .mc.g{background:#2f7d45}.flow.layout .mc.b{background:#2f5fb0}.flow.layout .mc.a{background:#6c727c}
.flow.layout .mc.rest{opacity:.3}
.flow.layout .mg,.flow.adds .mg{font:10.5px ui-monospace,Consolas,monospace;color:var(--muted);text-align:center;border:1px solid var(--rule);border-top:0;border-radius:0 0 4px 4px;padding-top:3px}
.flow.layout .lpair{position:relative}.flow.layout .lpair svg.fl-lines{z-index:0}.flow.layout .lpair .fl-lines path{opacity:.85}
.flow.layout .lrow + .lrow{padding-top:40px}
.flow.layout .lname,.flow.layout .lpair .jcode{position:relative;z-index:1;width:fit-content;text-shadow:0 0 3px var(--code-bg),0 0 3px var(--code-bg),0 0 2px var(--code-bg)}
.flow.layout .lmem{position:relative;z-index:1}
.flow.layout .mc,.flow.layout .mg{cursor:pointer}.flow.layout .mc{transition:opacity .15s}
.flow.layout .mg.on,.flow.adds .mg.on{color:var(--fg);border-color:var(--fg)}
.flow.adds .apart{padding:18px 14px 0;min-width:0}
.flow.adds .ahead{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.flow.adds .acount{font:11px ui-monospace,Consolas,monospace;color:var(--muted);white-space:nowrap}.flow.adds .acount.done{color:var(--accent);font-weight:700}
.flow.adds .apart .jcode{padding:2px 0 8px;white-space:pre-wrap}
.flow.adds .agrid{position:relative;display:grid;grid-template-columns:1.2em repeat(16,minmax(0,1fr));gap:4px clamp(2px,.7vw,5px);align-items:center;padding-right:3px}
.flow.adds .an{font:11px ui-monospace,Consolas,monospace;color:var(--muted)}
.flow.adds .ac{font:clamp(9px,2.5vw,12px) ui-monospace,Consolas,monospace;text-align:center;padding:6px 0;border-radius:4px;background:color-mix(in srgb,var(--fg) 15%,transparent);color:var(--fg);transition:opacity .2s,background .2s;min-width:0}
.flow.adds .ac.sum{font-weight:700;background:color-mix(in srgb,var(--accent) 34%,transparent)}
.flow.adds .ac.rest{opacity:.3}
.flow.adds .ac.sum.empty{color:transparent;background:transparent;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fg) 30%,transparent)}
.flow.adds .aframe{position:absolute;border:2px solid var(--accent);border-radius:6px;pointer-events:none;transition:left .25s,width .25s}
.flow.adds .aframe[hidden]{display:none}
@media (prefers-reduced-motion:reduce){.flow.adds .aframe{transition:none}}
.flow.layout .jsep,.flow.adds .jsep{height:1px;background:var(--rule);margin:18px 14px 0}
.flow.layout .fsay,.flow.adds .fsay{margin:12px 0 0;padding:0 14px 14px;line-height:1.6}
.flow.journey .jmap{display:grid;grid-template-columns:minmax(0,2fr) repeat(4,minmax(0,1fr));gap:3px;padding:12px 14px 0;align-items:stretch}
.flow.journey .jh{font:600 11px ui-monospace,Consolas,monospace;color:var(--muted);background:none;border:0;padding:2px 0 4px;text-align:center;cursor:pointer;line-height:1.25}
.flow.journey .jh.cur{color:var(--fg)}
.flow.journey .jh::before{content:"\\25BE";display:block;line-height:1;font-size:12px;visibility:hidden;color:var(--accent)}.flow.journey .jh.cur::before{visibility:visible}.flow.journey .jh:empty::before{content:none}
.flow.journey .jh.future{opacity:.45}
.flow.journey .jr{font:11.5px ui-monospace,Consolas,monospace;color:var(--muted);display:block;align-self:center;min-width:0;overflow-wrap:anywhere;line-height:1.25;position:relative}
.flow.journey .jr.sel{color:var(--fg);font-weight:700}.flow.journey .jr.cr::before{content:"\\25B8";color:var(--accent);position:absolute;left:-10px;font-weight:400}
.flow.journey .jr .jn{display:inline-block;min-width:2.1em;opacity:.55;font-weight:400}
@media (max-width:520px){.flow.journey .jr{font-size:10px}.flow.journey .jr .jn{display:block;min-width:0}.flow.journey .jr.sel .jn{color:var(--accent);opacity:1}}
.flow.journey .jc{cursor:pointer}.flow.journey .jr{cursor:pointer}
.flow.journey .jr,.flow.journey .jc{transition:opacity .15s}.flow.journey .jdim{opacity:.3}
.flow.journey .jc{font:11px ui-monospace,Consolas,monospace;text-align:center;padding:6px 2px;border-radius:5px;border:1px dashed color-mix(in srgb,var(--fg) 30%,transparent);color:var(--muted);transition:opacity .12s,border-color .12s}
.flow.journey .jc.loop{color:var(--fg)}
.flow.journey .jc.wide{background:color-mix(in srgb,var(--fg) 10%,transparent);color:var(--fg);font-weight:700}
.flow.journey .jc:hover{border-style:solid;border-color:color-mix(in srgb,var(--fg) 55%,transparent)}
.flow.journey .jc.pick{border:1px solid var(--accent);outline:2px solid var(--accent);outline-offset:1px;color:var(--fg)}
.flow.journey .jc.hov{border:1px dotted var(--accent);outline:2px dotted var(--accent);outline-offset:1px;color:var(--fg)}
.flow.journey .jlegend{font-size:11px;color:var(--muted);padding:8px 14px 0;line-height:1.5}
.flow.journey .jsep{height:1px;background:var(--rule);margin:12px 14px 0}
.flow.journey .jwhere{font-size:11.5px;color:var(--muted);padding:10px 14px 2px}
.flow.journey .jcode{font:12.5px/1.6 ui-monospace,Cascadia Code,Consolas,monospace;color:var(--code-fg);padding:2px 14px 6px;overflow-wrap:anywhere;white-space:pre-wrap;min-height:3.3em}
.flow.journey .jnew{background:color-mix(in srgb,var(--accent) 22%,transparent);border-radius:3px;padding:0 2px}
.flow.journey .jstrip{padding:6px 14px 0}
.flow.journey .jt{font-size:11px;color:var(--muted);margin-bottom:4px}
.flow.journey .jsg{display:grid;grid-template-columns:3.6em repeat(4,minmax(0,40px));gap:3px;align-items:center;justify-content:start}
.flow.journey .jh2{font:10px ui-monospace,Consolas,monospace;color:var(--muted);text-align:center}
.flow.journey .jsg .lane{min-height:26px;font-size:11.5px}
.flow.journey .fsay{min-height:5.8em}
.flow.load .lpart{padding:16px 14px 0}
.flow.load .jcode{font-size:clamp(10.5px,2.9vw,12.5px)}
.flow.load .pgrid{position:relative;max-width:460px;margin-bottom:8px}
.flow.load .prow{display:grid;grid-template-columns:clamp(84px,24vw,104px) repeat(4,minmax(0,1fr));gap:4px;align-items:center;margin:3px 0}
.flow.load .pn{font:11px ui-monospace,Consolas,monospace;color:var(--muted);text-align:right;padding-right:4px;white-space:nowrap}
.flow.load .ph span{font:10px ui-monospace,Consolas,monospace;color:var(--muted);text-align:center}
.flow.load .pc{font:12.5px ui-monospace,Consolas,monospace;text-align:center;border-radius:5px;padding:5px 0;min-height:30px;display:flex;flex-direction:column;justify-content:center;background:color-mix(in srgb,var(--fg) 12%,transparent);cursor:pointer;transition:opacity .15s;position:relative}
.flow.load .pc small{font-size:9px;line-height:1.1;opacity:.7}
.flow.load .res .pc{background:color-mix(in srgb,var(--accent) 22%,transparent)}
.flow.load .sum{border-top:1px solid var(--rule);padding-top:4px}.flow.load .sum .pc{font-weight:700}
.flow.load .pc.on{box-shadow:inset 0 0 0 2px var(--accent)}.flow.load .pc.off{opacity:.3}
.flow.load .pgap{height:44px}
.flow.load svg.fl-lines path{opacity:.8;transition:opacity .15s}.flow.load svg.fl-lines path.off{opacity:.15}
.flow.load .jsep{margin-top:12px}.flow.load .fsay{margin-top:12px}
.flow.strip .sg{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px clamp(3px,.8vw,6px);padding:14px 14px 0}
.flow.strip .sb{grid-row:1;grid-column:var(--dc);font:12px/1.25 system-ui,Segoe UI,sans-serif;color:var(--fg);text-align:center;padding:8px 3px;min-height:58px;border-radius:6px;border:1px solid color-mix(in srgb,var(--fg) 22%,transparent);background:color-mix(in srgb,var(--fg) 8%,transparent);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;transition:opacity .15s;min-width:0;overflow-wrap:anywhere}
.flow.strip .sb .sn{font:700 11px ui-monospace,Consolas,monospace;color:var(--muted)}
.flow.strip .sb small{font-size:10px;color:var(--muted)}
.flow.strip .sb.loop{border-style:dashed;border-color:color-mix(in srgb,var(--fg) 45%,transparent)}
.flow.strip .sb.on{outline:2px solid var(--accent);outline-offset:-1px}.flow.strip .sb.on .sn{color:var(--accent)}
.flow.strip .sb.off{opacity:.35}
.flow.strip .mg{grid-row:2;grid-column:var(--dcol);cursor:default;line-height:1.3;padding:3px 2px 0}
.flow.strip .mg.nw{display:none}
.flow.strip .swhere{font-size:11px;color:var(--muted);padding:2px 0 4px}
.flow.strip .sdet{padding:12px 14px 14px}.flow.strip .sdet .fsay{padding:0;margin:4px 0 0;line-height:1.6}
.flow.strip .sdet .jcode{padding:2px 0 6px}
@media (max-width:600px){
  .flow.strip .sg{grid-template-columns:repeat(4,minmax(0,1fr))}
  .flow.strip .sb{grid-row:var(--nr);grid-column:var(--nc)}
  .flow.strip .mg{grid-row:var(--nrow);grid-column:var(--ncol)}
  .flow.strip .mg.nw{display:block}.flow.strip .mg.dw{display:none}
}
.flow .lane small{display:block;font-size:9px;line-height:1.1;opacity:.75}
.flow .fhint{font-size:11.5px;color:var(--muted);margin-bottom:8px;padding:0 14px}
`);
document.head.appendChild(style);

/* ---- cells: a lane is {t | html, cls, val, from:[[row,lane],...]} ---- */
const chanCls = c => "chan " + c;
const word = (b0,b1,b2,b3) => [b0,b1,b2,b3];                         /* bytes, most significant first: {v, o} */
const by = (v,o) => ({v, o: v ? (o||"z") : "z"});
const zero = () => ({v:0, o:"z"});
const bytesCell = (b, from) => ({val:b, html:b.map(x=>`<s class="${x.o}">${hex2(x.v)}</s>`).join(""), cls:"px", from:from||null});
const numCell = (v, c, from) => ({val:v, t:String(v), cls:c?chanCls(c):"", from:from||null});
const labelCell = (t, from) => ({t, cls:chanCls(t[0].toLowerCase()), from:from||null});
const copyCell = (c, from) => ({...c, from});
const shl = (b, n) => b.map((x,i)=> b[i+n] || zero());                /* shift left by n bytes */
const shr = (b, n) => b.map((x,i)=> i-n>=0 ? b[i-n] : zero());
const orB = (a, b) => a.map((x,i)=> x.v ? x : b[i]);
const andB = (a, m) => a.map((x,i)=> m[i].v ? x : zero());
const range = n => Array.from({length:n},(_,i)=>i);

/* ---- operations: each returns the new row's cells and the lanes it reads ---- */
const op = {
  /* _mm_unpacklo_epi32(a, b) / _mm_unpackhi_epi32(a, b) */
  unpack:(a,b,hi)=>R=>{ const o=hi?2:0;
    return {cells:[[a,o],[b,o],[a,o+1],[b,o+1]].map(([n,i])=>copyCell(R[n][i],[[n,i]])), reads:[[a,[o,o+1]],[b,[o,o+1]]]}; },
  /* _mm_shuffle_ps(a, b, imm): two lanes picked from a, then two picked from b */
  shuf:(a,ia,b,ib)=>R=>({cells:[[a,ia[0]],[a,ia[1]],[b,ib[0]],[b,ib[1]]].map(([n,i])=>copyCell(R[n][i],[[n,i]])), reads:[[a,ia],[b,ib]]}),
  /* the same lane of one or two sources, combined by f */
  lane:(srcs,f,fmt)=>R=>{ const n=R[srcs[0]].length;
    return {cells:range(n).map(k=>({...fmt(f(...srcs.map(s=>R[s][k].val))), from:srcs.map(s=>[s,k])})), reads:srcs.map(s=>[s,range(n)])}; },
  /* _mm_packs_epi32(a, b): eight 16-bit lanes, clamped to the signed 16-bit range */
  packs:(a,b)=>R=>({cells:range(8).map(k=>{ const src=k<4?a:b, i=k%4, v=R[src][i].val, s=Math.max(-32768,Math.min(32767,v));
      return {val:s, t:String(s), cls:R[src][i].cls+(s!==v?" clip":""), from:[[src,i]]}; }), reads:[[a,range(4)],[b,range(4)]]})
};
const fmtBytes = b => bytesCell(b);
const fmtFloat = c => v => ({val:v, t:v.toFixed(1), cls:chanCls(c)});

function flow(host, cfg){
  host.classList.add("viz","flow"); host.dataset.day = host.dataset.day || 9999;
  if(cfg.bytes) host.classList.add("bytes");
  host.style.setProperty("--nw", cfg.nameW || "3.6em");
  const CW = typeof cfg.cell==="number" ? cfg.cell+"px" : cfg.cell;
  if(cfg.cell) host.style.setProperty("--cell", CW);
  const R = {};
  Object.entries(cfg.regs).forEach(([n,cells])=>R[n]=cells);
  const steps = [{code:cfg.intro.code, focus:cfg.intro.focus, say:cfg.intro.say, writes:[], reads:[]}];
  const filledAt = {}; Object.keys(cfg.regs).forEach(n=>filledAt[n]=0);
  /* an op writes one row (name), or fills lanes of several rows at once (rows); a cell may carry its own step (at) */
  cfg.ops.forEach((o,k)=>{
    const r = o.make ? o.make(R) : {reads:o.reads||[]};
    if(o.make){ if(o.name){ R[o.name] = r.cells; filledAt[o.name] = k+1; } else Object.entries(r.rows).forEach(([n,c])=>{ R[n] = c; filledAt[n] = k+1; }); }
    steps.push({code:o.code, focus:o.focus, say:o.say, writes:o.writes || (o.name ? [[o.name]] : []), reads:r.reads});
  });
  const panelOf = {}; cfg.panels.forEach((p,pi)=>p.rows.forEach(n=>panelOf[n]=pi));

  /* layout: built once, never rebuilt */
  const head = el("div","vtitle", cfg.title);
  const list = el("div","vlist");
  const stage = el("div","fstage");
  /* side by side where the panels fit; on a narrow screen they stack top to bottom instead of scrolling sideways */
  const toks = (cfg.cols||"1fr ".repeat(cfg.panels.length)).trim().split(/\s+/), pm = [].concat(cfg.pmin||190);
  const sideCols = toks.map((t,k)=>`minmax(${pm[k]??pm[0]}px,${t})`).join(" "), sideNeed = toks.reduce((s,t,k)=>s+(pm[k]??pm[0]),0) + 30*(toks.length-1) + 28;
  let stacked = false;
  const fitStage = ()=>{ stacked = host.clientWidth < sideNeed; stage.classList.toggle("stack", stacked); stage.style.gridTemplateColumns = stacked ? "minmax(0,1fr)" : sideCols; };
  fitStage();
  const cells = {}, rowName = {};
  cfg.panels.forEach(p=>{
    const panel = el("div","fpanel"); panel.append(el("div","fpt",p.title));
    const n0 = R[p.rows[0]].length;
    const lab = p.laneLabel || cfg.laneLabel || (i=>"lane "+i);
    const h = el("div","fhead"); h.append(el("div"), el("div","fl", range(n0).map(i=>`<span>${lab(i)}</span>`).join(""))); h.lastChild.style.gridTemplateColumns = cfg.cell ? `repeat(${n0},${CW})` : `repeat(${n0},1fr)`; panel.append(h);
    p.rows.forEach(n=>{
      const cnt = R[n].length, r = el("div","frow"), nm = el("div","fn",esc(n)), ln = el("div","fl");
      nm.title = n; ln.style.gridTemplateColumns = cfg.cell ? `repeat(${cnt},${CW})` : `repeat(${cnt},1fr)`; rowName[n]=nm;
      for(let k=0;k<cnt;k++){ const c = el("div","lane ghost","·"); c.dataset.r=n; c.dataset.l=k; cells[n+"\u0001"+k]=c; ln.append(c); }
      if((p.gapBefore||[]).includes(n)) r.style.marginTop = "16px";
      r.append(nm, ln); panel.append(r);
    });
    stage.append(panel);
  });
  const svg = document.createElementNS(NS,"svg"); svg.setAttribute("class","fl-lines"); stage.append(svg);
  const say = el("div","fsay");
  const bar = el("div","vbar");
  const back = el("button","","‹ Back"), next = el("button","primary","Next ›"), play = el("button","","▶ Play"), pos = el("span","vpos");
  bar.append(back,next,play,el("span","vlegend",'<span class="rd">read</span><span class="wr">written</span>'),pos);
  if(cfg.side){ const body = el("div","fside"); body.append(list, stage); host.append(head, body, say, el("div","fhint","Hover or tap any lane to trace it back to where it started."), bar); } else host.append(head, list, stage, say, el("div","fhint","Hover or tap any lane to trace it back to where it started."), bar);

  const cw = h => codeWrap(h, cfg.jday || 0);
  const lineHtml = (s,k)=>{ const f = s.focus && s.code.indexOf(s.focus); if(!s.focus || f<0) return cw(esc(s.code)); const a = s.code.slice(0,f), z = s.code.slice(f+s.focus.length); return `<span class="vdim">${cw(esc(a))}</span>${cw(esc(s.focus))}<span class="vdim">${cw(esc(z))}</span>`; };
  const lineBtns = []; steps.forEach((s,k)=>{ if(k && steps[k-1].code===s.code){ lineBtns.push(lineBtns[k-1]); return; } const b = el("button","vline"), t = el("span"); b.type="button"; t.innerHTML = cw(esc(s.code)); b.append(t); b.onclick=()=>{ stop(); i=k; draw(); }; list.append(b); lineBtns.push(b); });

  let i = 0, timer = null, hovering = null;
  const pt = (e, side)=>{ const a = stage.getBoundingClientRect(), b = e.getBoundingClientRect(); return [ (side==="r" ? b.right : b.left) - a.left + stage.scrollLeft, b.top - a.top + b.height/2 ]; };
  function link(from, to, w, o){
    if(stacked) return;                                       /* stacked panels: the highlighted lanes show the trace */
    if(panelOf[from[0]] >= panelOf[to[0]]) return;           /* only between panels: inside a panel, the column is the link */
    const [x1,y1] = pt(cells[from[0]+"\u0001"+from[1]], "r"), [x2,y2] = pt(cells[to[0]+"\u0001"+to[1]], "l"), dx = Math.max(12, (x2-x1)/2);
    const p = document.createElementNS(NS,"path");
    p.setAttribute("d", `M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}`);
    p.setAttribute("stroke-width", w); p.setAttribute("opacity", o); svg.append(p);
  }
  const parents = (n,k)=> (R[n][k].from || []);
  function ancestry(n,k){                                   /* every lane this one was made from */
    const seen = new Map(), todo = [[n,k]];
    while(todo.length){ const [a,b] = todo.pop(); parents(a,b).forEach(p=>{ const key=p[0]+"\u0001"+p[1]; if(!seen.has(key)){ seen.set(key,p); todo.push(p); } }); }
    return [...seen.values()];
  }
  function drawLines(){
    svg.replaceChildren();
    svg.setAttribute("width", 0); svg.setAttribute("width", stage.scrollWidth); svg.setAttribute("height", stage.clientHeight);
    if(hovering){
      const all = [hovering, ...ancestry(...hovering)];
      all.forEach(([n,k])=>parents(n,k).forEach(p=>link(p,[n,k],2.2,1)));
    } else if(cfg.stepLines === true){
      steps[i].writes.forEach(([w,ls])=>(ls||R[w].map((_,k)=>k)).forEach(k=>parents(w,k).forEach(p=>link(p,[w,k],1.5,.55))));
    }
  }
  function draw(){
    const s = steps[i];
    Object.keys(cells).forEach(key=>{
      const n = key.split("\u0001")[0], k = +key.split("\u0001")[1], c = cells[key];
      c.className = "lane";
      const v = R[n][k];
      if((v.at ?? filledAt[n]) <= i){
        if(v.html!==undefined) c.innerHTML = v.html; else c.textContent = v.t;
        if(v.cls) c.classList.add(...v.cls.split(" "));
      } else { c.textContent = "·"; c.classList.add("ghost"); }
    });
    Object.values(rowName).forEach(x=>x.className="fn");
    s.reads.forEach(([n,ls])=>{ rowName[n].classList.add("rd"); ls.forEach(k=>cells[n+"\u0001"+k].classList.add("rd")); });
    s.writes.forEach(([w,ls])=>{ rowName[w].classList.add("wr"); (ls||R[w].map((_,k)=>k)).forEach(k=>cells[w+"\u0001"+k].classList.add("wr","flash")); });
    if(cfg.dimRest !== false && i>0) Object.values(cells).forEach(c=>{ if(!c.classList.contains("ghost") && !c.classList.contains("rd") && !c.classList.contains("wr")) c.classList.add("dim"); });
    lineBtns.forEach((b,k)=>{ const on = lineBtns[i]===b; b.classList.toggle("cur", on); b.setAttribute("aria-current", on?"step":"false"); b.firstChild.innerHTML = on ? lineHtml(steps[i],i) : cw(esc(steps[k].code)); });
    say.innerHTML = symWrap(s.say);
    pos.textContent = `step ${i+1} of ${steps.length}`;
    back.disabled = i===0; next.disabled = i===steps.length-1;
    hovering = null; drawLines();
  }
  function trace(c){
    if(!c || c.classList.contains("ghost")) return;
    hovering = [c.dataset.r, +c.dataset.l];
    const keep = new Set([c]); c.classList.add("me");
    ancestry(...hovering).forEach(([n,k])=>{ const e = cells[n+"\u0001"+k]; keep.add(e); e.classList.add("hot"); });
    Object.values(cells).forEach(e=>{ if(!keep.has(e) && !e.classList.contains("ghost")) e.classList.add("dim"); });
    drawLines();
  }
  function untrace(){
    if(!hovering) return; hovering = null;
    Object.values(cells).forEach(e=>e.classList.remove("me","hot","dim"));
    drawLines();
  }
  stage.addEventListener("mouseover", e=>{ const c = e.target.closest(".lane"); if(c){ untrace(); trace(c); } });
  stage.addEventListener("mouseleave", untrace);
  stage.addEventListener("click", e=>{ const c = e.target.closest(".lane"); untrace(); if(c) trace(c); });

  function stop(){ clearInterval(timer); timer=null; play.textContent="▶ Play"; }
  back.onclick = ()=>{ stop(); if(i>0){ i--; draw(); } };
  next.onclick = ()=>{ stop(); if(i<steps.length-1){ i++; draw(); } };
  play.onclick = ()=>{
    if(timer){ stop(); return; }
    if(i===steps.length-1){ i=0; draw(); }
    play.textContent = "❚❚ Pause";
    timer = setInterval(()=>{ if(i<steps.length-1){ i++; draw(); } else stop(); }, 900);
  };
  /* keep the layout still: the explanation gets the height of the longest one */
  function hold(){
    const keep = i; say.style.minHeight = ""; let tall = 0;
    steps.forEach(s=>{ say.innerHTML = s.say; tall = Math.max(tall, say.getBoundingClientRect().height); });
    say.style.minHeight = Math.ceil(tall)+"px"; say.innerHTML = symWrap(steps[keep].say); drawLines();
  }
  draw(); hold();
  new ResizeObserver(()=>{ fitStage(); hold(); }).observe(host);
}

/* ======== day 117: four channel registers into four pixels ======== */
function interleave117(host){
  const labels = (c)=>range(4).map(k=>labelCell(c+k));
  const u = (name,a,b,hi,say)=>({name, make:op.unpack(a,b,hi), code:`${name} = ${hi?"unpackhi":"unpacklo"}(${a}, ${b});`, say});
  flow(host, {
    title: "Day 117, first route: four channels into four pixels",
    regs: {B:labels("B"), R:labels("R"), G:labels("G"), A:labels("A")},
    panels: [
      {title:"after the maths: one channel per register", rows:["B","R","G","A"]},
      {title:"round 1", rows:["BR0","BR1","GA0","GA1"]},
      {title:"round 2: one pixel per register", rows:["pixel 0","pixel 1","pixel 2","pixel 3"]}
    ],
    intro: {code:"// one register per channel, four pixels each", say:"Each register in the left panel holds one channel of four pixels. Memory wants <code>B0 G0 R0 A0</code>, then <code>B1 G1 R1 A1</code>, so each result register has to hold one whole pixel. The eight instructions below only move lanes; each fills one row of the middle or right panel."},
    ops: [
      u("BR0","B","R",false,"Round 1. <code>unpacklo</code> alternates the <b>low</b> two lanes of its sources: B0, R0, B1, R1."),
      u("BR1","B","R",true,"<code>unpackhi</code> does the same with the <b>high</b> two lanes: B2, R2, B3, R3."),
      u("GA0","G","A",false,"Green and alpha get the same treatment."),
      u("GA1","G","A",true,"Round 1 is done. Each middle row holds two pixels’ worth of two channels."),
      u("pixel 0","BR0","GA0",false,"Round 2 applies the same instruction to the middle rows. Alternating the low halves of <code>BR0</code> and <code>GA0</code> gives B0 G0 R0 A0: all of pixel 0."),
      u("pixel 1","BR0","GA0",true,"The high halves of the same two rows give pixel 1."),
      u("pixel 2","BR1","GA1",false,"The same two instructions on <code>BR1</code> and <code>GA1</code> give pixel 2 …"),
      u("pixel 3","BR1","GA1",true,"… and pixel 3. Eight unpacks in all.")
    ]
  });
}

/* ======== day 582: three channel registers into memory order ======== */
function transpose582(host){
  const labels = (c)=>range(4).map(k=>labelCell(c+k));
  const s = (name,a,ia,b,ib,say)=>({name, make:op.shuf(a,ia,b,ib), code:`${name} = shuffle(${a}: ${ia}, ${b}: ${ib});`, say});
  flow(host, {
    title: "Day 582: three channel registers into memory order",
    regs: {x:labels("R"), y:labels("G"), z:labels("B")},
    panels: [
      {title:"red, green and blue of four texels", rows:["x","y","z"]},
      {title:"stage 1", rows:["XY","YZ","XZ"]},
      {title:"stage 2: memory order", rows:["out.x","out.y","out.z"]}
    ],
    intro: {code:"// three registers, one channel each", say:"Memory order is <code>R0 G0 B0 R1 | G1 B1 R2 G2 | B2 R3 G3 B3</code>: three registers of four lanes. Six <code>shufps</code> instructions get there, three per stage. Each takes two lanes from its first source and two from its second."},
    ops: [
      s("XY","x",[0,2],"y",[0,2],"Lanes 0 and 2 of <code>x</code>, then lanes 0 and 2 of <code>y</code>."),
      s("YZ","y",[1,3],"z",[1,3],"Lanes 1 and 3 of <code>y</code> and of <code>z</code>."),
      s("XZ","x",[1,3],"z",[0,2],"Lanes 1 and 3 of <code>x</code>, lanes 0 and 2 of <code>z</code>."),
      s("out.x","XY",[0,2],"XZ",[2,0],"Stage 2. The first output is R0 G0 B0 R1: texel 0 and the red of texel 1."),
      s("out.y","YZ",[0,2],"XY",[1,3],"The second output continues with G1 B1 R2 G2."),
      s("out.z","XZ",[3,1],"YZ",[1,3],"The third ends with B2 R3 G3 B3.")
    ]
  });
}

/* ======== day 118: pixels in memory into channel registers ======== */
const PIXELS = [0xFFD04020, 0xFF30A050, 0xC02060C8, 0x80F0E0A0];
function unpack118(host){
  const mem = PIXELS.map(p=>bytesCell([by(p&255,"b"), by((p>>>8)&255,"g"), by((p>>>16)&255,"r"), by(p>>>24,"a")]));  /* lowest address first */
  const mask = range(4).map(()=>bytesCell([zero(),zero(),zero(),{v:255,o:"z"}]));
  const rev = b => [...b].reverse();
  const ch = (name,n,c)=>[
    {name:`>> ${8*n}`, make:op.lane(["SampleA"], b=>shr(b,n), fmtBytes), code:`${name} = _mm_and_si128(_mm_srli_epi32(SampleA, ${8*n}), MaskFF);`, focus:`_mm_srli_epi32(SampleA, ${8*n})`, say:`${["","For green, first slide every lane right by one byte, so green moves into the bottom byte.","For red, slide every lane right by two bytes.","For alpha, slide every lane right by three bytes. The shift fills the top with zeros, so only alpha is left."][n]}`},
    {name, make:op.lane([`>> ${8*n}`,"MaskFF"], andB, fmtBytes), code:`${name} = _mm_and_si128(_mm_srli_epi32(SampleA, ${8*n}), MaskFF);`, say:n===3?"The mask changes nothing here, since the shift already cleared the other bytes. The code masks anyway, the same as for the other channels.":["","…then mask: only green is left.","…then mask: alpha is cleared, red is left."][n]}
  ];
  const tex = (c,src)=>({name:`TexelA${c}`, make:op.lane([src], b=>b[3].v, fmtFloat(c)), code:`__m128 TexelA${c} = _mm_cvtepi32_ps(${src});`, say: c==="a" ? "Alpha. Now there is one register per channel and one lane per pixel: <b>structure of arrays</b>. All the colour math runs four-wide with no further shuffling." : `Convert ${src.toLowerCase()} to float.`});
  flow(host, { jday:118,
    title: "Day 118, the way in: from pixels in memory to channels",
    dimRest: true,
    bytes: true, nameW: "5em", pmin: 330, cols: "1.05fr 1fr", laneLabel:i=>"pixel "+i, stepLines: false,
    regs: {memory:mem, MaskFF:mask},
    panels: [
      {title:"memory, and what the shifts do to it", rows:["memory","SampleA","MaskFF",">> 8",">> 16",">> 24"]},
      {title:"one register per channel", rows:["Blue","Green","Red","Alpha","TexelAb","TexelAg","TexelAr","TexelAa"]}
    ],
    intro: {code:"// four pixels in memory, one after another: B G R A | B G R A | ...", say:"This is an <b>array of structures</b>: the channels of one pixel sit together, and the maths wants all the reds together. Bytes in the memory row are in address order, lowest first."},
    ops: [
      {name:"SampleA", make:op.lane(["memory"], rev, fmtBytes), code:"__m128i SampleA = _mm_loadu_si128((__m128i *)Ptr);", say:"One load pulls 16 bytes into a register, one pixel per lane. Inside a lane the bytes read <b>A R G B</b>, most significant first, the reverse of memory order. Texels cannot be loaded this way: the texels of four pixels sit at unrelated addresses, so they are fetched one by one."},
      {name:"Blue", make:op.lane(["SampleA","MaskFF"], andB, fmtBytes), code:"Blue = _mm_and_si128(SampleA, MaskFF);", say:"AND with <code>000000FF</code> in every lane. Only the lowest byte survives: four blue values."},
      ...ch("Green",1,"g"), ...ch("Red",2,"r"), ...ch("Alpha",3,"a"),
      tex("b","Blue"), tex("g","Green"), tex("r","Red"), tex("a","Alpha")
    ]
  });
}

/* ======== day 118: channel registers back into pixels ======== */
function pack118(host){
  const OUT = "__m128i Out = _mm_or_si128(_mm_or_si128(Sr, Sg), _mm_or_si128(Sb, Sa));";
  const chans = [["r",16,x=>(x>>>16)&255],["g",8,x=>(x>>>8)&255],["b",0,x=>x&255],["a",24,x=>x>>>24]];
  const Bl = {}; chans.forEach(([c,,f])=>Bl["Blended"+c]=PIXELS.map(p=>({...fmtFloat(c)(f(p)), from:null})));
  const ints = chans.map(([c])=>({name:"Int"+c, make:op.lane(["Blended"+c], v=>[zero(),zero(),zero(),by(v,c)], fmtBytes), code:`__m128i Int${c} = _mm_cvtps_epi32(Blended${c});`,
    say: c==="r" ? "Round to integers, one channel at a time. Each value lands in the bottom byte of its lane." : ({g:"Green, the same way.", b:"Blue.", a:"Alpha."})[c]}));
  const shifts = [["r",2,"Now move each channel to the byte where a pixel keeps it. Red goes up two bytes."],["g",1,"Green goes up one byte."],["b",0,"Blue is already in the bottom byte, where a pixel keeps it. No shift: the value is copied as it is."],["a",3,"Alpha goes up three bytes, to the top."]]
    .map(([c,n,say])=>({name:"S"+c, make:op.lane(["Int"+c], b=>shl(b,n), fmtBytes), code: n ? `__m128i S${c} = _mm_slli_epi32(Int${c}, ${8*n});` : `__m128i S${c} = Int${c};`, say}));
  flow(host, { jday:118,
    title: "Day 118, the way out: from channels back to pixels",
    dimRest: true,
    bytes: true, nameW: "5em", pmin: 330, cols: "1fr 1fr", laneLabel:i=>"pixel "+i,
    regs: Bl,
    panels: [
      {title:"floats, then integers", rows:["Blendedr","Blendedg","Blendedb","Blendeda","Intr","Intg","Intb","Inta"]},
      {title:"shifted into place, then OR", rows:["Sr","Sg","Sb","Sa","Sr | Sg","Sb | Sa","Out"]}
    ],
    intro: {code:"// after blending: one float register per channel", say:"After the blending each register holds one channel. The screen wants <code>AARRGGBB</code> pixels, one per lane."},
    ops: [
      ...ints, ...shifts,
      {name:"Sr | Sg", make:op.lane(["Sr","Sg"], orB, fmtBytes), code:OUT, focus:"_mm_or_si128(Sr, Sg)", say:"OR them together, starting with red and green. The bytes don’t overlap, so the OR keeps both."},
      {name:"Sb | Sa", make:op.lane(["Sb","Sa"], orB, fmtBytes), code:OUT, focus:"_mm_or_si128(Sb, Sa)", say:"Blue and alpha, the same way. This OR does not need the first one’s result, so the processor can do both at the same time."},
      {name:"Out", make:op.lane(["Sr | Sg","Sb | Sa"], orB, fmtBytes), code:OUT, say:"The outer OR joins the two halves: four finished pixels in one register, ready for one store. The pairing of the ORs is a viewer’s suggestion."}
    ]
  });
}

/* ======== day 146: left and right samples into the sound card's order ======== */
function audio146(host){
  const L=[100,200,300,40000], R=[-100,-200,-300,-400];
  flow(host, {
    title: "The mixer’s last step: interleave left and right",
    cols: "1fr 1fr 1.9fr", pmin: [140,140,300], nameW: "3em", laneLabel:i=>"lane "+i,
    regs: {L:L.map(v=>numCell(v,"r")), R:R.map(v=>numCell(v,"b"))},
    panels: [
      {title:"mixed channels", rows:["L","R"]},
      {title:"interleaved", rows:["LR0","LR1"]},
      {title:"16-bit samples", rows:["S01"]}
    ],
    intro: {code:"// mixed as two separate float buffers, converted to 32-bit ints", say:"The sound card wants <code>L R L R …</code> as 16-bit integers. One value here, 40000, is too loud to fit."},
    ops: [
      {name:"LR0", make:op.unpack("L","R",false), code:"__m128i LR0 = _mm_unpacklo_epi32(L, R);", say:"Weave together the <b>low</b> halves."},
      {name:"LR1", make:op.unpack("L","R",true), code:"__m128i LR1 = _mm_unpackhi_epi32(L, R);", say:"Weave together the <b>high</b> halves."},
      {name:"S01", make:op.packs("LR0","LR1"), code:"__m128i S01 = _mm_packs_epi32(LR0, LR1);", say:"Squeeze eight 32-bit values into eight 16-bit ones. <b>Saturation</b> clamps 40000 to 32767 for free, so no clamping code is needed. The outlined lane is the clamped one."}
    ]
  });
}

/* ======== day 118: four texels per pixel, fetched one by one ======== */
function fetch118(host){
  const W = 6, H = 4;
  const argb = (x,y)=>[255, 32+40*x, 32+40*y, 200-20*(x+y)];                      /* a gradient, so neighbours differ */
  const texel = (x,y)=>{ const [a,r,g,b] = argb(x,y); return bytesCell([by(a,"a"),by(r,"r"),by(g,"g"),by(b,"b")]); };
  const rows = {}; range(H).forEach(y=>rows["y = "+y] = range(W).map(x=>texel(x,y)));
  const FX = [0,1,2,4], FY = [0,0,1,2];                                             /* four neighbouring screen pixels */
  const regs = {...rows, "FetchX_4x":FX.map(v=>numCell(v)), "FetchY_4x":FY.map(v=>numCell(v))};
  const names = ["SampleA","SampleB","SampleC","SampleD"], off = [[0,0],[1,0],[0,1],[1,1]];
  const loadsText = I=>`SampleA..D = texels (${FX[I]},${FY[I]}) (${FX[I]+1},${FY[I]}) (${FX[I]},${FY[I]+1}) (${FX[I]+1},${FY[I]+1})`;
  /* all four Sample rows, built once; each lane appears in the step of its loop pass */
  const make = R=>{ const out = {}; names.forEach((n,j)=>out[n] = range(4).map(I=>{
      const x = FX[I]+off[j][0], y = FY[I]+off[j][1];
      return {...R["y = "+y][x], from:[["y = "+y, x]], at:1+I}; })); return {rows:out, reads:[]}; };
  const step = (I,say)=>({
    code:`I = ${I}:  FetchX = ${FX[I]}, FetchY = ${FY[I]}   // ${loadsText(I)}`, say,
    writes: names.map(n=>[n,[I]]),
    reads: [["FetchX_4x",[I]],["FetchY_4x",[I]],[`y = ${FY[I]}`,[FX[I],FX[I]+1]],[`y = ${FY[I]+1}`,[FX[I],FX[I]+1]]]
  });
  const first = step(0, "");
  flow(host, { jday:118,
    title: "Day 118, the texture fetch: four unrelated addresses, sixteen ordinary loads",
    bytes: true, nameW: "6.4em", pmin: [175,430,330], cols: "0.7fr 1.7fr 1.1fr", laneLabel:i=>"pixel "+i,
    regs,
    panels: [
      {title:"where the four pixels sample", rows:["FetchX_4x","FetchY_4x"]},
      {title:"the texture: 6 × 4 texels", rows:range(H).map(y=>"y = "+y), laneLabel:i=>"x = "+i},
      {title:"what the loop fills in", rows:names}
    ],
    intro: {code:"// FetchX_4x, FetchY_4x: where each of the four pixels lands in the texture", say:"Each pixel needs a 2×2 block of texels for blending: the texel at (x, y), the one to its right, and the two below. The four pixels sit at positions that have nothing in common, so no single load can serve them. The loop therefore takes one pixel per pass and does four ordinary loads."},
    ops: [
      {...first, make, say:"Pass 0 reads <code>FetchX</code> and <code>FetchY</code> from lane 0, which gives the texel address, then loads A at (0, 0), B one texel to the right, C one row down, D both. Each load fills lane 0 of one <code>Sample</code> row."},
      step(1,"Pass 1: pixel 1 samples (1, 0). Its block shares two texels with pixel 0’s. The code does not notice: it loads all four again."),
      step(2,"Pass 2: pixel 2 samples (2, 1), a different row of the texture."),
      step(3,"Pass 3: pixel 3 samples (4, 2). Four passes, sixteen loads. The four <code>Sample</code> rows are now full registers, and the pixel math can run four-wide.")
    ]
  });
}

/* ======== day 112–113: one instruction, four answers ======== */
function add112(host){
  host.classList.add("viz","flow","static","adds"); host.dataset.day = host.dataset.day || 9999;
  const N = 16, A = [3,1,4,1,5,9,2,6,5,3,5,8,9,7,9,3], B = [2,7,1,8,2,8,1,8,2,8,4,5,9,4,5,2];
  host.innerHTML = `<div class="vtitle">One instruction, four answers</div>
    <div class="vbar"><button type="button" class="primary">▶ Play</button><button type="button">↺ Replay</button></div>
    <div class="lhint">Sixteen pairs of numbers, one sum for each pair. Both versions run at the same pace: one add instruction per tick.</div>
    <div class="jsep"></div>`;
  const [play, again] = host.querySelectorAll(".vbar button");
  const rule = host.querySelector(".jsep");
  const part = (label, code, width)=>{
    const p = el("div","apart");
    const row = (name, vals, cls)=>`<div class="an">${name}</div>${vals.map(v=>`<div class="ac ${cls}">${v}</div>`).join("")}`;
    p.innerHTML = `<div class="ahead"><div class="lname">${label}</div><div class="acount"></div></div><div class="jcode">${code}</div>
      <div class="agrid">${row("a",A,"")}${row("b",B,"")}${row("=",A.map((a,i)=>a+B[i]),"sum")}<div></div>${[0,1,2,3].map(()=>`<div class="mg" style="grid-column:span 4"></div>`).join("")}<div class="aframe"></div></div>`;
    host.insertBefore(p, rule);
    const cells = [...p.querySelectorAll(".ac")], sums = cells.slice(2*N), groups = [...p.querySelectorAll(".mg")], frame = p.querySelector(".aframe"), count = p.querySelector(".acount");
    return { total: N/width, draw(t){
      const done = Math.min(t, N/width), filled = done*width, busy = done>0 && t<=N/width;
      cells.forEach((c,k)=>{ const i = k%N; c.classList.toggle("rest", t>0 && i>=filled); c.classList.toggle("now", busy && i>=filled-width && i<filled); });
      sums.forEach((c,i)=>c.classList.toggle("empty", i>=filled));
      groups.forEach((g,n)=>{ const adds = width===1 ? Math.max(0, Math.min(4, filled-4*n)) : (filled>4*n ? 1 : 0); g.textContent = adds+(adds===1?" add":" adds"); g.classList.toggle("on", filled>=4*n+4); });
      count.textContent = `${done} ${width>1?"wide ":""}add instruction${done===1?"":"s"}${done===N/width?" · done":""}`; count.classList.toggle("done", done===N/width);
      frame.hidden = !busy;
      if(busy){ const a = sums[filled-width], b = sums[filled-1], top = cells[filled-width];
        Object.assign(frame.style, {left:(a.offsetLeft-3)+"px", width:(b.offsetLeft+b.offsetWidth-a.offsetLeft+6)+"px", top:(top.offsetTop-3)+"px", height:(a.offsetTop+a.offsetHeight-top.offsetTop+6)+"px"}); }
    } };
  };
  const parts = [
    part("a loop, one pair per pass", "for(int i = 0; i &lt; 16; ++i)\n    result[i] = a[i] + b[i];", 1),
    part("4-wide, four pairs per pass", symWrap("for(int i = 0; i &lt; 4; ++i)   // A[i], B[i]: four floats each\n    Result[i] = _mm_add_ps(A[i], B[i]);"), 4)];
  host.append(el("div","fsay","<b>Loop.</b> Sixteen add instructions, one sum each.<br><b>4-wide.</b> Four add instructions, four sums each. That is SIMD: single instruction, multiple data."));
  host.lastChild.style.minHeight = 0;
  /* starts at the empty rows and plays only when the reader presses Play; the extra tick clears the frames */
  let t = 0, timer = null;
  const draw = ()=>parts.forEach(p=>p.draw(t));
  const stop = ()=>{ clearInterval(timer); timer = null; play.textContent = "▶ Play"; };
  const start = ()=>{ if(timer) return; play.textContent = "❚❚ Pause"; timer = setInterval(()=>{ t++; draw(); if(t>N) stop(); }, 450); };
  play.onclick = ()=>{ if(timer) stop(); else { if(t>=N) t = 0; draw(); start(); } };
  again.onclick = ()=>{ stop(); t = 0; draw(); start(); };
  draw();
  window.addEventListener("resize", draw);
}

/* ======== day 114: the eight steps of one pixel (a strip; hover or tap a step for its code) ======== */
function steps114(host){
  host.classList.add("viz","flow","layout","strip"); host.dataset.day = host.dataset.day || 9999;
  const F = "handmade_render_group.cpp, day 114";
  const ref = (t,l)=>`<a class="vref" data-day="114" data-t="${t}" data-label="${l.replace(/"/g,"&quot;")}" href="#">${t}</a>`;
  /* label, code (verbatim from day 114, de-indented), where, text */
  const S = [
    ["U, V", `v2 PixelP = V2i(X, Y);
v2 d = PixelP - Origin;

real32 U = Inner(d, nXAxis);
real32 V = Inner(d, nYAxis);`, "lines 556–560",
     "Work out where the pixel lands on the texture: two coordinates, <code>U</code> and <code>V</code>, each a dot product of the pixel’s offset from the origin with one axis. "+ref("12:04","DrawRectangleHopefullyQuickly: Test U and V instead")],
    ["inside?", `if((U >= 0.0f) &&
   (U <= 1.0f) &&
   (V >= 0.0f) &&
   (V <= 1.0f))`, "lines 562–565",
     "If either is outside 0 to 1, the pixel is not part of the sprite, and everything after this <code>if</code> is skipped. "+ref("12:14","From the captions: Only test U and V")],
    ["read 4 texels", `uint8 *TexelPtr = ((uint8 *)Texture->Memory) + Y*Texture->Pitch + X*sizeof(uint32);
uint32 SampleA = *(uint32 *)(TexelPtr);
uint32 SampleB = *(uint32 *)(TexelPtr + sizeof(uint32));
uint32 SampleC = *(uint32 *)(TexelPtr + Texture->Pitch);
uint32 SampleD = *(uint32 *)(TexelPtr + Texture->Pitch + sizeof(uint32));

real32 TexelAr = (real32)((SampleA >> 16) & 0xFF);`, "lines 582–588; lines 589–606 unpack the other channels and texels the same way",
     "Read the four texels around that spot, A to D, one 32-bit load each, and split each into its four channels as floats. The four pixels of a pass read from four unrelated places in the texture, so in the code of this series this is the one step that stays a scalar loop (<a href=\"#scalar\">below</a>). "+ref("27:07","From the captions: Sample A, B, C and D")+" "+ref("36:44","From the captions: Unpack sample A")],
    ["to linear", `// NOTE(casey): Convert texture from sRGB to "linear" brightness space
TexelAr = Square(Inv255*TexelAr);
TexelAg = Square(Inv255*TexelAg);
TexelAb = Square(Inv255*TexelAb);
TexelAa = Inv255*TexelAa;`, "lines 608–612; texels B, C and D follow the same way",
     "Convert from the stored sRGB values to linear brightness: scale 0–255 to 0–1 and <b>square</b>. Alpha is only scaled. "+ref("35:40","From the captions: Convert to linear in place")],
    ["blend texels", `real32 l0 = ifY*ifX;
real32 l1 = ifY*fX;
real32 l2 = fY*ifX;
real32 l3 = fY*fX;

real32 Texelr = l0*TexelAr + l1*TexelBr + l2*TexelCr + l3*TexelDr;`, "lines 633–638; green, blue and alpha follow the same way",
     "Blend the four texels by how close the spot is to each (<em>bilinear</em> filtering). The four weights come from the fractional parts of the texture position, <code>fX</code> and <code>fY</code>."],
    ["tint", `Texelr = Texelr*Color.r;

Texelr = Clamp01(Texelr);`, "lines 644 and 650; the other channels the same way",
     "Multiply by a tint colour, then clamp red, green and blue to 0–1."],
    ["blend with screen", `real32 Destr = (real32)((*Pixel >> 16) & 0xFF);
Destr = Square(Inv255*Destr);
real32 InvTexelA = (1.0f - Texela);
real32 Blendedr = InvTexelA*Destr + Texelr;`, "lines 655, 661, 667 and 668; red shown, the other channels the same way",
     "Read the pixel already on screen, convert it the same way, and blend: new + (1 − new alpha) × old. The texture’s colours are already multiplied by its alpha (<em>premultiplied</em>); <code>DEBUGLoadBMP</code> does that when it reads the file."],
    ["pack", `Blendedr = One255*SquareRoot(Blendedr);

*Pixel = (((uint32)(Blendeda + 0.5f) << 24) |
          ((uint32)(Blendedr + 0.5f) << 16) |
          ((uint32)(Blendedg + 0.5f) << 8) |
          ((uint32)(Blendedb + 0.5f) << 0));`, "lines 674 and 680–683",
     "Take the square root to get back to sRGB, scale to 0–255, add 0.5 to round, and pack the four channels into one 32-bit pixel. "+ref("16:26","From the captions: Linear space, blend, repack")]
  ];
  /* groups = the stages of the code window; [label, desktop columns, narrow placement] */
  const G = [["U and V","1/2","1/2",2],["Edge test","2/3","2/3",2],["Fetch texels, unpack channels","3/4","3/4",2],["Arithmetic","4/8",null,2],["Arithmetic","",  "4/5",2],["Arithmetic","","1/4",4],["Pack and store","8/9","4/5",4]];
  const boxes = S.map(([lab],k)=>`<button type="button" class="sb${k===2?" loop":""}" data-k="${k}" style="--dc:${k+1};--nc:${k%4+1};--nr:${k<4?1:3}"><span class="sn">${k+1}</span>${lab}${k===2?'<small>stays a loop</small>':""}</button>`).join("");
  const brackets = G.map(([lab,dc,nc,nr])=>`<div class="mg${dc?"":" nw"}${nc?"":" dw"}" style="${dc?`--dcol:${dc};`:""}${nc?`--ncol:${nc};--nrow:${nr};`:""}">${lab}</div>`).join("");
  host.innerHTML = `<div class="vtitle">One pixel, eight steps (day 114)</div>
    <div class="lhint">The routine’s steps for each pixel, in order. Hover or tap a step for its code; tap again to let go. The labels underneath are the stages of the code window further down. Dashed: the one step that stays a scalar loop; every other step works on four values side by side.</div>
    <div class="sg">${boxes}${brackets}</div>
    <div class="jsep"></div>
    <div class="sdet"></div>`;
  const det = host.querySelector(".sdet"), bs = [...host.querySelectorAll(".sb")];
  let held = null;
  function show(k){
    bs.forEach((b,j)=>{ b.classList.toggle("on", (k??0)===j); b.classList.toggle("off", (k??0)!==j); });
    if(k===null) k = 0;                                       /* nothing held: step 1 */
    const [lab,code,where,say] = S[k];
    det.innerHTML = `<div class="lname">${k+1}. ${lab}</div><div class="swhere">${F}, ${where}</div><div class="jcode">${codeWrap(esc(code),114)}</div><div class="fsay">${say}</div>`;
    if(window.wireVrefs) window.wireVrefs(det);
  }
  bs.forEach((b,k)=>{
    b.onmouseenter = ()=>show(k);
    b.onclick = ()=>{ held = held===k ? null : k; show(held); };
  });
  host.querySelector(".sg").onmouseleave = ()=>show(held);
  document.addEventListener("click", ev=>{ if(held!==null && !host.contains(ev.target)){ held = null; show(null); } });
  /* the explanation keeps the height of its tallest state, so nothing below moves */
  function reserve(){ det.style.minHeight = "0px"; let tall = 0; for(let k=0;k<S.length;k++){ show(k); tall = Math.max(tall, det.getBoundingClientRect().height); } det.style.minHeight = Math.ceil(tall)+"px"; show(held); }
  reserve();
  let rw = host.clientWidth; new ResizeObserver(()=>{ if(host.clientWidth!==rw){ rw = host.clientWidth; reserve(); } }).observe(host);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
}

/* ======== day 116: four pixel positions into registers (static: everything at once, hover follows one pixel) ======== */
function set115(host){
  const XI = 16, Y = 7, OX = 13.5, OY = 4.5, N = range(4);
  host.classList.add("viz","flow","layout","load"); host.dataset.day = host.dataset.day || 9999;
  const code = s => `<div class="jcode">${codeWrap(esc(s), 116)}</div>`;
  /* k is the pixel a cell belongs to */
  const row = (name, vals, o={}) => `<div class="prow ${o.cls||""}"><span class="pn">${name}</span>${vals.map((v,j)=>{ const k = o.typed ? 3-j : j; return `<span class="pc" data-k="${k}">${o.sub?`<small>${o.sub(j)}</small>`:""}${v}</span>`; }).join("")}</div>`;
  const heads = (lab) => `<div class="prow ph"><span></span>${N.map(j=>`<span>${lab(j)}</span>`).join("")}</div>`;
  host.innerHTML = `<div class="vtitle">Loading four pixel positions (XI = 16)</div>
    <div class="lhint">One pass of <code>XI += 4</code>: the pixels x = 16 to 19 on row Y = 7. The origin (13.5, 4.5) is an example value. Hover or tap a number to follow its pixel.</div>
    <div class="lpart"><div class="lname">x: four different values</div>
    ${code("__m128 PixelPx =\n    _mm_set_ps((real32)(XI + 3),\n               (real32)(XI + 2),\n               (real32)(XI + 1),\n               (real32)(XI + 0));")}
    <div class="pgrid cross">${heads(j=>"arg "+(j+1))}${row("as typed", N.map(j=>XI+3-j), {typed:true, sub:j=>"XI + "+(3-j)})}
    <div class="pgap"></div>${row("PixelPx", N.map(k=>XI+k), {cls:"res"})}${heads(k=>"lane "+k)}</div></div>
    <div class="lpart"><div class="lname">y: one value, copied</div>
    ${code("__m128 PixelPy = _mm_set1_ps((real32)Y);")}
    <div class="pgrid">${row("PixelPy", N.map(()=>Y), {cls:"res"})}</div></div>
    <div class="lpart"><div class="lname">offset from the origin</div>
    ${code("__m128 dx = _mm_sub_ps(PixelPx, Originx_4x);")}
    <div class="pgrid">${row("PixelPx", N.map(k=>XI+k))}${row("− Originx_4x", N.map(()=>OX))}${row("= dx", N.map(k=>XI+k-OX), {cls:"res sum"})}</div>
    ${code("__m128 dy = _mm_sub_ps(PixelPy, Originy_4x);")}
    <div class="pgrid">${row("PixelPy", N.map(()=>Y))}${row("− Originy_4x", N.map(()=>OY))}${row("= dy", N.map(()=>Y-OY), {cls:"res sum"})}</div></div>
    <div class="jsep"></div>
    <div class="fsay" style="min-height:0"><b>The order.</b> <code>_mm_set_ps</code> takes the highest lane first, so <code>XI + 3</code>, typed first, lands in lane 3 <a class="vref" data-day="116" data-t="1:06:35" data-label="From the captions: set_ps is backwards" href="#">1:06:35</a>.<br><b>One value for all.</b> <code>_mm_set1_ps</code> puts the same number in all four lanes: <code>Y</code> here, and the origin once before the loop.<br><b>Lane by lane.</b> <code>_mm_sub_ps</code> subtracts lane from lane, giving the offset for four pixels in one instruction.</div>`;
  if(window.wireVrefs) window.wireVrefs(host);

  const grid = host.querySelector(".cross"), svg = document.createElementNS(NS,"svg"); svg.setAttribute("class","fl-lines"); grid.prepend(svg);
  let held = null, shown = null;
  function show(k){
    shown = k; svg.replaceChildren();
    host.querySelectorAll(".pc").forEach(c=>{ const on = k!==null && +c.dataset.k===k; c.classList.toggle("on", on); c.classList.toggle("off", k!==null && !on); });
    const o = grid.getBoundingClientRect(); svg.setAttribute("width", o.width); svg.setAttribute("height", o.height);
    const rows = grid.querySelectorAll(".prow:not(.ph)");
    N.forEach(p=>{
      const a = rows[0].querySelector(`[data-k="${p}"]`).getBoundingClientRect(), b = rows[1].querySelector(`[data-k="${p}"]`).getBoundingClientRect();
      const x1 = a.left-o.left+a.width/2, y1 = a.bottom-o.top, x2 = b.left-o.left+b.width/2, y2 = b.top-o.top, dy = (y2-y1)/2;
      const path = document.createElementNS(NS,"path");
      path.setAttribute("d", `M${x1},${y1} C${x1},${y1+dy} ${x2},${y2-dy} ${x2},${y2}`);
      path.setAttribute("stroke-width", k===p ? 2.4 : 1.4); if(k!==null && k!==p) path.setAttribute("class","off");
      svg.append(path);
    });
  }
  host.querySelectorAll(".pc").forEach(c=>{
    c.onmouseenter = ()=>show(+c.dataset.k);
    c.onmouseleave = ()=>show(held);
    c.onclick = ()=>{ const k = +c.dataset.k; held = held===k ? null : k; show(held); };
  });
  document.addEventListener("click", ev=>{ if(held!==null && !ev.target.closest(".pc")){ held = null; show(null); } });
  new ResizeObserver(()=>show(shown)).observe(grid);
  show(null);
}

/* ======== day 115: where the data sits (static: both layouts at once) ======== */
function layout115(host){
  host.classList.add("viz","flow","static","layout"); host.dataset.day = host.dataset.day || 9999;
  const aos = [], soa = [];
  for(let i=0;i<4;i++) "rgba".split("").forEach(a=>aos.push(a+i));
  "rgba".split("").forEach(a=>{ for(let i=0;i<4;i++) soa.push(a+i); });
  /* r, g, b, a in the channel colours of viz.css; the example is the blackboard one of day 115 (from the captions); what one load grabs is at full strength */
  const row = (name, code, arr, n, label)=>`<div class="lrow"><div class="lname">${name}</div><div class="jcode">${code}</div><div class="lmem">${arr.map((t,i)=>`<div class="mc ${t[0]}${i<4?"":" rest"}" data-v="${t}" data-g="${i>>2}">${t}</div>`).join("")}${Array.from({length:16/n},(_,g)=>`<div class="mg" data-g="${g}" style="grid-column:span ${n}">${label(g)}</div>`).join("")}</div></div>`;
  host.innerHTML = `<div class="vtitle">Where the data sits decides what one load can grab</div>
    <div class="lhint">Memory, lowest address first. One 4-wide load grabs a bracketed four. Hover or tap one to see where its values sit in the other layout.</div>
    <div class="lpair">
    ${row("array of structures", "struct color { float r, g, b, a; };  color C[4];", aos, 4, g=>"C["+g+"]")}${row("structure of arrays", "struct colors { float *R, *G, *B, *A; };", soa, 4, g=>"RGBA"[g])}</div>
    <div class="jsep"></div>
    <div class="fsay" style="min-height:0"><b>Array of structures.</b> One 4-wide load grabs <code>r0 g0 b0 a0</code>: one whole pixel. Math that wants four reds has to collect them first.<br><b>Structure of arrays.</b> The same load grabs four reds, ready for the same instruction on all four.</div>`;
  focus115(host);
}

/* a group of four in one layout, and lines to the same four values in the other */
function focus115(host){
  const pair = host.querySelector(".lpair"), rows = [...pair.querySelectorAll(".lrow")];
  const svg = document.createElementNS(NS,"svg"); svg.setAttribute("class","fl-lines"); pair.prepend(svg);
  let held = null, shown = null;
  function show(at){
    shown = at; svg.replaceChildren();
    const [r,g] = at || [0,0];
    const picked = [...rows[r].querySelectorAll(`.mc[data-g="${g}"]`)], names = picked.map(c=>c.dataset.v);
    rows.forEach((row,ri)=>{
      row.querySelectorAll(".mc").forEach(c=>c.classList.toggle("rest", at ? !names.includes(c.dataset.v) : +c.dataset.g!==0));
      row.querySelectorAll(".mg").forEach(m=>m.classList.toggle("on", !!at && ri===r && +m.dataset.g===g));
    });
    if(!at) return;
    const o = pair.getBoundingClientRect();
    svg.setAttribute("width", o.width); svg.setAttribute("height", o.height);
    picked.forEach(c=>{
      const d = rows[1-r].querySelector(`.mc[data-v="${c.dataset.v}"]`);
      const [top,bot] = r===0 ? [c,d] : [d,c], a = top.getBoundingClientRect(), b = bot.getBoundingClientRect();
      const x1 = a.left-o.left+a.width/2, y1 = a.bottom-o.top, x2 = b.left-o.left+b.width/2, y2 = b.top-o.top, dy = (y2-y1)/2;
      const p = document.createElementNS(NS,"path");
      p.setAttribute("d", `M${x1},${y1} C${x1},${y1+dy} ${x2},${y2-dy} ${x2},${y2}`);
      p.setAttribute("stroke-width", 1.8); svg.append(p);
    });
  }
  rows.forEach((row,r)=>row.querySelectorAll(".mc,.mg").forEach(c=>{
    const at = [r, +c.dataset.g];
    c.onmouseenter = ()=>show(at);
    c.onclick = ()=>{ held = held && held+""===at+"" ? null : at; show(held); };
  }));
  pair.onmouseleave = ()=>show(held);
  document.addEventListener("click", ev=>{ if(held && !ev.target.closest(".mc,.mg")){ held = null; show(null); } });
  window.addEventListener("resize", ()=>show(shown));
}

/* ======== days 114-118: one routine, scalar to wide (progress map + one line followed through) ======== */
function journey115(host){
  if(host){ host.classList.add("viz","flow","journey"); host.dataset.day = host.dataset.day || 9999; }
  const DAYS = ["Day 114","Day 115","Day 116","Day 117","Day 118"];
  const ROWS = ["U and V","Edge test","Fetch texels","Unpack channels","Arithmetic","Pack and store"];
  const NUM  = ["1","2","3","3","4–7","8"];
  const MAP = [   /* state of each stage at the end of each day, read from that day's source: one pixel / loop over four / wide */
    ["one","loop","wide","wide","wide"],
    ["one","loop","loop","loop","wide"],
    ["one","loop","loop","loop","loop"],
    ["one","loop","loop","loop","wide"],
    ["one","loop","wide","wide","wide"],
    ["one","loop","loop","wide","wide"]
  ];
  const WORD = {one:"one", loop:"loop", wide:"wide"};
  /* code as it stands in each day's handmade_render_group.cpp; ⟦ ⟧ marks what changed since the day before */
  const H = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/⟦([\s\S]*?)⟧/g,(m,t)=>'<span class="jnew">'+t.replace(/\n(\s*)/g,"</span>\n$1<span class=\"jnew\">")+"</span>").replace(/<span class="jnew"><\/span>/g,"");
  const PASS1 = "inside one pass of the pixel loop (<code>X</code> goes up by 1): a single pixel";
  const PASS4 = "inside <code>for(int I = 0; I &lt; 4; ++I)</code>, in a pass of four pixels (<code>XI</code> goes up by 4)";
  const RUN1  = "no loop over <code>I</code>: the code runs once per pass of four pixels";
  const UVW = [
`__m128 PixelPx = ⟦_mm_set_ps((real32)(XI + 3),
                            (real32)(XI + 2),
                            (real32)(XI + 1),
                            (real32)(XI + 0))⟧;
__m128 PixelPy = ⟦_mm_set1_ps((real32)Y)⟧;

__m128 dx = ⟦_mm_sub_ps(PixelPx, Originx_4x)⟧;
__m128 dy = ⟦_mm_sub_ps(PixelPy, Originy_4x)⟧;
__m128 U = ⟦_mm_add_ps(_mm_mul_ps(dx, nXAxisx_4x), _mm_mul_ps(dy, nXAxisy_4x))⟧;
__m128 V = ⟦_mm_add_ps(_mm_mul_ps(dx, nYAxisx_4x), _mm_mul_ps(dy, nYAxisy_4x))⟧;`];
  const DATA = [
    [ /* U and V */
      {inside:PASS1, code:H(`v2 PixelP = V2i(X, Y);
v2 d = PixelP - Origin;

real32 U = Inner(d, nXAxis);
real32 V = Inner(d, nYAxis);`), say:"One pixel per pass: its position, its offset from the origin, and two dot products."},
      {inside:PASS4, code:H(`v2 PixelP = V2i(⟦XI + I⟧, Y);
v2 d = PixelP - Origin;

real32 U = Inner(d, nXAxis);
real32 V = Inner(d, nYAxis);`), say:"The same four lines, now inside the loop over <code>I</code>. The x position is <code>XI + I</code>, so the four pixels of a pass are handled one after another."},
      {inside:"before the loop over <code>I</code>, once per pass of four pixels", code:H(UVW[0]), say:"The positions, offsets and dot products are four-wide. <code>PixelPx</code> holds <code>XI + 0</code> to <code>XI + 3</code> in its four lanes, and the constants (<code>Originx_4x</code> and the others) hold one value copied into every lane."},
      {inside:"before the loop over <code>I</code>, once per pass of four pixels", code:H(UVW[0].replace(/⟦|⟧/g,"")), say:"Unchanged since day 116."}
    ],
    [ /* Edge test */
      {inside:PASS1, code:H(`if((U >= 0.0f) &&
   (U <= 1.0f) &&
   (V >= 0.0f) &&
   (V <= 1.0f))
{
    // the rest of the routine`), say:"A branch: a pixel outside the sprite skips the rest of the routine."},
      {inside:PASS4, code:H(`⟦ShouldFill[I] =⟧ ((U >= 0.0f) &&
                 (U <= 1.0f) &&
                 (V >= 0.0f) &&
                 (V <= 1.0f));
⟦if(ShouldFill[I])⟧`), say:"The test is stored per pixel in an array of four, and the later loops ask <code>ShouldFill[I]</code>."},
      {inside:PASS4, code:H(`ShouldFill[I] = ((⟦M(U, I)⟧ >= 0.0f) &&
                 (⟦M(U, I)⟧ <= 1.0f) &&
                 (⟦M(V, I)⟧ >= 0.0f) &&
                 (⟦M(V, I)⟧ <= 1.0f));`), say:"<code>U</code> and <code>V</code> are four-wide now, so the loop reads one lane of each with <code>M(a, i)</code>. The test itself still runs once per pixel."},
      {inside:RUN1, code:H(`__m128i WriteMask = ⟦_mm_castps_si128(_mm_and_ps(_mm_and_ps(_mm_cmpge_ps(U, Zero),
                                                           _mm_cmple_ps(U, One)),
                                                _mm_and_ps(_mm_cmpge_ps(V, Zero),
                                                           _mm_cmple_ps(V, One))))⟧;`), say:"Four comparisons for four pixels. The result is a mask, all ones in a lane whose pixel is inside the sprite, and it is used when the pixels are stored."}
    ],
    [ /* Fetch texels */
      {inside:PASS1, code:H(`uint8 *TexelPtr = ((uint8 *)Texture->Memory) + Y*Texture->Pitch + X*sizeof(uint32);
uint32 SampleA = *(uint32 *)(TexelPtr);`), say:"One address and one 32-bit read per texel (A, B, C and D are the four texels of the bilinear blend)."},
      {inside:PASS4, code:H(`uint8 *TexelPtr = ((uint8 *)Texture->Memory) + Y*Texture->Pitch + X*sizeof(uint32);
uint32 SampleA = *(uint32 *)(TexelPtr);`), say:"The same lines, inside the loop over <code>I</code>."},
      {inside:PASS4, code:H(`uint8 *TexelPtr = ((uint8 *)Texture->Memory) + Y*Texture->Pitch + X*sizeof(uint32);
uint32 SampleA = *(uint32 *)(TexelPtr);`), say:"Unchanged: the loading code is not converted on day 116."},
      {inside:"inside <code>for(int I = 0; I &lt; 4; ++I)</code>, after the four-wide address maths", code:H(`int32 FetchX = ⟦Mi(FetchX_4x, I)⟧;
int32 FetchY = ⟦Mi(FetchY_4x, I)⟧;

uint8 *TexelPtr = ((uint8 *)Texture->Memory) + FetchY*Texture->Pitch + FetchX*sizeof(uint32);
⟦Mi(SampleA, I)⟧ = *(uint32 *)(TexelPtr);`), say:"The texel coordinates are computed four-wide, but the reads stay a loop: each lane holds an address, and no SSE instruction loads from four unrelated addresses."}
    ],
    [ /* Unpack channels */
      {inside:PASS1, code:H(`real32 ⟦TexelAr⟧ = (real32)((SampleA >> 16) & 0xFF);`), say:"One pixel per pass, and <code>TexelAr</code> is a single float: the red channel of the first texel."},
      {inside:PASS4, code:H(`TexelAr⟦[I]⟧ = (real32)((SampleA >> 16) & 0xFF);`), say:"A pass now covers four pixels. <code>TexelAr</code> becomes an array of four floats, and the same statement runs once for each <code>I</code>. Still one value at a time."},
      {inside:PASS4, code:H(`⟦M(TexelAr, I)⟧ = (real32)((SampleA >> 16) & 0xFF);`), say:"<code>TexelAr</code> becomes a <code>__m128</code>: four floats in one register. <code>M(a, i)</code> reaches into one lane of it, so the statement still runs four times. The data now sits where an instruction can use all four lanes, which is why the arithmetic that follows can be wide while this line is not."},
      {inside:RUN1, code:H(`⟦__m128 TexelAr = _mm_cvtepi32_ps(_mm_and_si128(_mm_srli_epi32(SampleA, 16), MaskFF));⟧`), say:"The loop is gone. <code>SampleA</code> holds the four texels, one per lane. One shift, one mask and one conversion each work on all four lanes, so one run fills all of <code>TexelAr</code>."}
    ],
    [ /* Arithmetic */
      {inside:PASS1, code:H(`TexelAr = Square(Inv255*TexelAr);`), say:"Scale from 0–255 to 0–1 and square (an approximation of the sRGB curve), for one value."},
      {inside:PASS4, code:H(`TexelAr[I] = Inv255*TexelAr[I];
TexelAr[I] *= TexelAr[I];`), say:"The same two operations, once per <code>I</code>, on array elements."},
      {inside:RUN1, code:H(`TexelAr = ⟦mmSquare(_mm_mul_ps(Inv255_4x, TexelAr))⟧;`), say:"The loop is gone. <code>_mm_mul_ps</code> multiplies four lanes at once, and <code>Inv255_4x</code> is <code>1/255</code> copied into every lane."},
      {inside:RUN1, code:H(`TexelAr = mmSquare(_mm_mul_ps(Inv255_4x, TexelAr));`), say:"Unchanged since day 116."}
    ],
    [ /* Pack and store */
      {inside:PASS1, code:H(`*Pixel = (((uint32)(Blendeda + 0.5f) << 24) |
          ((uint32)(Blendedr + 0.5f) << 16) |
          ((uint32)(Blendedg + 0.5f) << 8) |
          ((uint32)(Blendedb + 0.5f) << 0));`), say:"Four channels shifted into place and combined into one 32-bit pixel, stored once."},
      {inside:PASS4+", only if <code>ShouldFill[I]</code>", code:H(`*(⟦Pixel + I⟧) = (((uint32)(Blendeda⟦[I]⟧ + 0.5f) << 24) |
                ((uint32)(Blendedr⟦[I]⟧ + 0.5f) << 16) |
                ((uint32)(Blendedg⟦[I]⟧ + 0.5f) << 8) |
                ((uint32)(Blendedb⟦[I]⟧ + 0.5f) << 0));`), say:"The same packing, once per pixel, writing to <code>Pixel + I</code>."},
      {inside:PASS4+", only if <code>ShouldFill[I]</code>", code:H(`*(Pixel + I) = (((uint32)(⟦M(Blendeda, I)⟧ + 0.5f) << 24) |
                ((uint32)(⟦M(Blendedr, I)⟧ + 0.5f) << 16) |
                ((uint32)(⟦M(Blendedg, I)⟧ + 0.5f) << 8) |
                ((uint32)(⟦M(Blendedb, I)⟧ + 0.5f) << 0));`), say:"The blended channels are four-wide registers now, so the loop reads one lane of each with <code>M(a, i)</code>."},
      {inside:RUN1, code:H(`__m128i Out = ⟦_mm_or_si128(_mm_or_si128(Sr, Sg), _mm_or_si128(Sb, Sa))⟧;

__m128i MaskedOut = ⟦_mm_or_si128(_mm_and_si128(WriteMask, Out),
                                 _mm_andnot_si128(WriteMask, OriginalDest))⟧;
⟦_mm_storeu_si128((__m128i *)Pixel, MaskedOut)⟧;`), say:"The shifted channels (<code>Sr</code>, <code>Sg</code>, <code>Sb</code>, <code>Sa</code>) are combined with OR in all four lanes, the mask from the edge test keeps the old pixel where a pixel is outside the sprite, and one 16-byte store writes four pixels."}
    ]
  ];
  /* where Casey does it: [day, time, label]. Day 118 has no captions, so its labels are the episode guide's chapter titles. */
  const C = "From the captions: ";
  const LINKS = [
    [ [[114,"12:04","DrawRectangleHopefullyQuickly: Test U and V instead"]],
      [[115,"1:01:15",C+"Pixel position relative to the origin, four times"]],
      [[116,"1:03:41",C+"Make dx, dy, U and V wide"],[116,"1:06:09",C+"PixelPx with _mm_set_ps"]],
      [[116,"1:03:41",C+"Make dx, dy, U and V wide"]] ],
    [ [[114,"12:14",C+"Only test U and V"]],
      [[115,"1:01:24",C+"Store only whether the pixel is valid"]],
      [[116,"1:07:07",C+"Read U and V by lane"]],
      [[118,"29:43","Using comparisons to generate WriteMask directly"],[118,"31:50","Working WriteMask with wide operations"]] ],
    [ [[114,"27:07",C+"Sample A, B, C and D"]],
      [[115,"1:01:31",C+"Look up the texels"]],
      [[116,"1:08:09",C+"One loop left at the top"]],
      [[118,"39:45","Adjusting the texture fetch to use the wide values"],[118,"46:00","Everything in SIMD now but texel loads"]] ],
    [ [[114,"36:44",C+"Unpack sample A"]],
      [[115,"53:07",C+"One loop does all the loads"]],
      [[116,"12:51",C+"Set one lane through a float pointer"]],
      [[118,"48:30","Pulling out colors using masks and shifting"]] ],
    [ [[114,"35:40",C+"Convert to linear in place"]],
      [[115,"54:02",C+"Loop through the values again"]],
      [[116,"14:42",C+"The four-wide multiply"]],
      [[116,"14:42",C+"The four-wide multiply"]] ],
    [ [[114,"16:26",C+"Linear space, blend, repack"]],
      [[115,"56:57",C+"The pack loop"]],
      [[116,"41:31",C+"Convert the remaining variables"]],
      [[117,"46:38",C+"OR the four registers together"],[118,"9:00","Masking out the invalid new values"]] ]
  ];
  const linkHtml = ls => ls.map(([d,t,l])=>`<a class="vref" data-day="${d}" data-t="${t}" data-label="${l.replace(/"/g,"&quot;")}" href="#">${t}</a>`).join(" ");
  /* day 117, read from its source: only the blend's additions and the packing changed since day 116 */
  const plain = h => h.replace(/<span class="jnew">|<\/span>/g,"");
  const D117 = [0,1,2,3].map(r=>({...DATA[r][2], code:plain(DATA[r][2].code), say:"Unchanged since day 116."}));
  D117.push({inside:RUN1, code:H(`Texelr = _mm_add_ps(⟦_mm_add_ps(_mm_mul_ps(l0, TexelAr), _mm_mul_ps(l1, TexelBr)),
                     _mm_add_ps(_mm_mul_ps(l2, TexelCr), _mm_mul_ps(l3, TexelDr))⟧);`),
    say:"The bilinear blend adds its four products in two pairs, then adds the pairs, instead of adding the products one after another. The rest of the arithmetic is unchanged since day 116."});
  D117.push({inside:RUN1, code:H(`__m128i Intr = ⟦_mm_cvttps_epi32(_mm_add_ps(Blendedr, Half_4x))⟧;
__m128i Sr = ⟦_mm_slli_epi32(Intr, 16)⟧;

__m128i Out = ⟦_mm_or_si128(_mm_or_si128(Sr, Sg), _mm_or_si128(Sb, Sa))⟧;
⟦_mm_storeu_si128((__m128i *)Pixel, Out)⟧;`),
    say:"The loop over <code>I</code> is gone. Each channel gets 0.5 added and is converted to integers by truncation (<code>_mm_cvttps_epi32</code>), shifted into its byte with <code>_mm_slli_epi32</code>, and the four are combined with <code>_mm_or_si128</code>. One unaligned store, <code>_mm_storeu_si128</code>, writes all four pixels, including any outside the sprite; a note in the code asks to write only those with <code>ShouldFill[I]</code> true."});
  const L117 = [[],[],[],[],[],[[117,"46:38","From the captions: The upper bits are zero, so shift and OR"],[117,"1:01:43","Debugger: Note that we are writing unaligned"]]];
  DATA.forEach((row,r)=>row.splice(3,0,D117[r])); LINKS.forEach((row,r)=>row.splice(3,0,L117[r]));
  /* day 118, measured against day 117 */
  DATA[4][4].say = "Unchanged since day 117."; LINKS[4][4] = [];
  DATA[5][4].say = "New since day 117: the conversion is <code>_mm_cvtps_epi32</code>, which rounds by the current rounding mode, instead of adding 0.5 and truncating, and the mask from the edge test keeps the old pixel where a pixel is outside the sprite. One 16-byte store still writes four pixels.";
  LINKS[5][4] = LINKS[5][4].filter(l=>l[0]===118);
  window.JSTAGE = (r,i) => DATA[r][i].say + " " + linkHtml(LINKS[r][i]);   /* the code window below shows the same explanations */
  if(!host) return;                                         /* shelved: only the explanations are used, by the code window */
  let i = 0, r = 3, pinned = null, timer = null, hr = null, hi = null, locked = false;
  const head = el("div","vtitle","Four days: from one pixel at a time to four at once");
  const map = el("div","jmap");
  map.append(el("div","jh"));
  const heads = DAYS.map((d,k)=>{ const b = el("button","jh",d.replace("Day ","Day<br>")); b.type="button"; b.onclick=()=>{ stop(); i=k; draw(); }; map.append(b); return b; });
  const cellsEl = [], rowEls = [];
  let loose = false;
  const pick = ri => { if(hr!==null){ hr=hi=null; draw(); } if(pinned===null && !locked && r!==ri){ r=ri; draw(); } };
  const pin = ri => { hr=hi=null; pinned = (pinned===ri) ? null : ri; r = ri; draw(); };
  ROWS.forEach((name,ri)=>{
    const n = el("div","jr",`<span class="jn">${NUM[ri]}</span> ${name}`); map.append(n); rowEls.push(n);
    n.onmouseenter = ()=>pick(ri); n.onclick = ()=>pin(ri);
    DAYS.forEach((d,k)=>{ const c = el("div","jc "+MAP[ri][k], WORD[MAP[ri][k]]); c.onmouseenter = ()=>{ if(!locked && (pinned===null || pinned===ri)){ loose=false; hr=ri; hi=k; draw(); } }; c.onclick = ()=>{ if(locked && r===ri && i===k){ locked=false; pinned=null; stop(); hr=ri; hi=k; loose=true; draw(); return; } loose=false; hr=hi=null; locked=true; stop(); r=ri; if(pinned!==null) pinned=ri; i=k; draw(); }; map.append(c); cellsEl.push([ri,k,c]); });
  });
  document.addEventListener("click", ev=>{ if(ev.target.closest(".jmap,button,a,.sym,.dpop")) return; if(locked || pinned!==null){ locked=false; pinned=null; draw(); } });
  map.onmouseleave = ()=>{ if(hr!==null){ hr=hi=null; draw(); } };
  const legend = el("div","jlegend","<b>one</b>: a pixel per pass &nbsp; <b>loop</b>: four pixels per pass, one lane at a time &nbsp; <b>wide</b>: all four lanes in one instruction. Each column is the code at the end of that day. Hover a row to see its code. Click its name to hold the row while you step through the days; click it again to release.");
  const where = el("div","jwhere"), code = el("div","jcode");
  const strip = el("div","jstrip"), say = el("div","fsay"), bar = el("div","vbar");
  const back = el("button","","‹ Back"), next = el("button","primary","Next ›"), play = el("button","","▶ Play"), pos = el("span","vpos");
  bar.append(back,next,play,pos);
  /* execution strip: fixed 4 x 4 grid, rows are steps in time, columns are pixels */
  const stripT = el("div","jt"); strip.append(stripT);
  const sg = el("div","jsg"); strip.append(sg);
  sg.append(el("div")); range(4).forEach(k=>sg.append(el("div","jh2","pixel "+k)));
  const sc = [];
  range(4).forEach(t=>{ sg.append(el("div","jh2","step "+(t+1))); sc.push(range(4).map(k=>{ const c = el("div","lane ghost","·"); sg.append(c); return c; })); });
  const dyn = el("div","jdyn"); dyn.append(where, code, strip, say);
  host.append(head, bar, el("div","fhint jtop","Click a day to jump to it. Click a row name to hold the row, then step through the days."), map, legend, el("div","jsep"), dyn);
  function stop(){ clearInterval(timer); timer=null; play.textContent="▶ Play"; }
  function draw(){
    const R = hr!==null ? hr : r, I = hi!==null ? hi : i, hov = hr!==null && (loose || !(hr===r && hi===i));   /* loose: just unlocked, the cell under the pointer shows as a preview */
    heads.forEach((h,k)=>{ h.classList.toggle("cur",k===I); h.classList.toggle("future",k>I); });
    rowEls.forEach((n,ri)=>{ n.classList.toggle("sel",ri===R); n.classList.toggle("pin",ri===pinned); n.classList.toggle("cr",ri===R); n.classList.toggle("jdim",ri!==R); });
    cellsEl.forEach(([ri,k,c])=>{ c.classList.toggle("pick",ri===r && k===i && !hov); c.classList.toggle("hov",hov && ri===hr && k===hi); c.classList.toggle("jdim",ri!==R); });
    const s = DATA[R][I], st = MAP[R][I];
    where.innerHTML = "inside: "+s.inside; code.innerHTML = codeWrap(s.code, +DAYS[I].slice(4));
    stripT.textContent = ROWS[R].toLowerCase()+", when each pixel is done";
    sc.forEach((row,t)=>row.forEach((c,k)=>{ const filled = st==="wide" ? t===0 : t===k;
      c.className = "lane" + (filled ? " chan r" : " ghost"); c.textContent = filled ? "p"+k : "·"; }));
    say.innerHTML = `<b>${DAYS[I]}.</b> `+s.say+" "+linkHtml(LINKS[R][I]); if(window.wireVrefs) window.wireVrefs(say); pos.textContent = `stage ${I+1} of ${DAYS.length}`;
    back.disabled = I===0; next.disabled = I===DAYS.length-1;
  }
  back.onclick=()=>{ stop(); if(i>0){ i--; draw(); } }; next.onclick=()=>{ stop(); if(i<DAYS.length-1){ i++; draw(); } };
  play.onclick=()=>{ if(timer){ stop(); return; } if(i===DAYS.length-1) i=0; draw(); play.textContent="❚❚ Pause"; timer=setInterval(()=>{ if(i<DAYS.length-1){ i++; draw(); } else stop(); }, 1800); };
  /* each changing part gets the height of its tallest (row, day) state, so nothing below it moves when the reader hovers or steps */
  function reserve(){
    const keep = [r,i,hr,hi]; hr = hi = null;
    const parts = [where, code, strip, say], tall = parts.map(()=>0);
    parts.forEach(p=>{ p.style.boxSizing = "border-box"; p.style.minHeight = "0px"; });
    for(let rr=0; rr<ROWS.length; rr++) for(let ii=0; ii<DAYS.length; ii++){ r=rr; i=ii; draw(); parts.forEach((p,k)=>tall[k] = Math.max(tall[k], p.getBoundingClientRect().height)); }
    r = keep[0]; i = keep[1]; hr = keep[2]; hi = keep[3]; draw(); parts.forEach((p,k)=>p.style.minHeight = Math.ceil(tall[k])+"px");
  }
  reserve();
  let rw = host.clientWidth; new ResizeObserver(()=>{ if(host.clientWidth!==rw){ rw = host.clientWidth; reserve(); } }).observe(host);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
  draw();
}

const MAP = {journey115, layout115, set115, steps114, add112, fetch118, interleave117, transpose582, unpack118, pack118, audio146};
document.querySelectorAll("[data-viz]").forEach(h=>{ if(MAP[h.dataset.viz]) MAP[h.dataset.viz](h); });
if(!document.querySelector("[data-viz=\"journey115\"]")) journey115(null);   /* the "Four days" table is shelved; its texts still serve the code window */
})();
