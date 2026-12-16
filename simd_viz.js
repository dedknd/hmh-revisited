/* Interactive lane diagrams. Every value shown is computed here, not typed in. */
(function(){
"use strict";
const el = (tag, cls, html) => { const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e; };
const hex2 = n => (n & 255).toString(16).toUpperCase().padStart(2,"0");

/* ---- cell builders ---- */
const num  = (v, cls) => ({t:String(v), cls:cls||""});
const none = () => ({t:"·", cls:"empty"});
/* a 32-bit lane drawn as four bytes, A R G B (most significant first) */
function px(v){
  const b=[v>>>24, (v>>>16)&255, (v>>>8)&255, v&255], c=["a","r","g","b"];
  return {cls:"px", html:b.map((x,i)=>`<s class="${x?c[i]:"z"}">${hex2(x)}</s>`).join("")};
}
/* same, but the colour says which channel each byte came from after a shift */
function pxFrom(v, origin){
  const b=[v>>>24, (v>>>16)&255, (v>>>8)&255, v&255];
  return {cls:"px", html:b.map((x,i)=>`<s class="${origin[i]||"z"}">${hex2(x)}</s>`).join("")};
}
/* ---- debugger-style marking: what the current instruction reads and writes ---- */
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
/* r and w are lists of [name in the code, row name or names, lanes (default all)] */
function markCode(text, r, w){
  const role=new Map();
  (r||[]).forEach(([tok])=>role.set(tok,"rd")); (w||[]).forEach(([tok])=>role.set(tok,"wr"));
  if(!role.size) return esc(text);
  const toks=[...role.keys()].sort((a,b)=>b.length-a.length).map(reEsc).join("|");
  const re=new RegExp("(?<![A-Za-z0-9_])("+toks+")(?![A-Za-z0-9_])","g");
  return text.split("\n").map(line=>{
    const c=line.indexOf("//"), code=c<0?line:line.slice(0,c), comment=c<0?"":line.slice(c);
    return code.split(re).map((p,i)=> i%2 ? `<span class="${role.get(p)}">${esc(p)}</span>` : esc(p)).join("")+esc(comment);
  }).join("\n");
}
/* intrinsic names in a stepper line get the same hover box as in the code blocks */
const symWrap = html => html.replace(/(?<![A-Za-z0-9_])(_mm\w+)(?![A-Za-z0-9_])/g, (m,n)=> window.DEFS && DEFS[n] ? `<span class="f sym" data-n="${n}">${n}</span>` : m);
const legend = () => el("span","vlegend",'<span class="rd">read</span><span class="wr">written</span>');
function rowMarks(r, w){
  const m=new Map();
  const put=(list,cls)=>(list||[]).forEach(([,rows,lanes])=>[].concat(rows||[]).forEach(n=>m.set(n,{cls,lanes})));
  put(r,"rd"); put(w,"wr");
  return m;
}
function rowEl(r, mark){
  const row = el("div","vrow"+(r.fresh?" fresh":""));
  const name = el("div","vname"+(mark?" "+mark.cls:""), r.name);
  row.appendChild(name);
  const lanes = el("div","vlanes n"+r.cells.length);
  r.cells.forEach((c,k)=>{
    const d = el("div","lane "+(c.cls||""), c.html!==undefined ? c.html : c.t);
    if(c.bg) d.style.background=c.bg;
    if(mark && (!mark.lanes || mark.lanes.includes(k))) d.classList.add(mark.cls, ...(mark.cls==="wr"?["flash"]:[]));
    lanes.appendChild(d);
  });
  row.appendChild(lanes);
  return row;
}
/* live diagrams have no listing: flash whatever a drag or a mode switch changed */
function liveRows(host, list, marks){
  const old=host._seen, seen=new Map();
  host.replaceChildren(...list.map(r=>{
    const row=rowEl(r, marks && marks.get(r.name));
    const sig=r.cells.map(c=>[c.t,c.html,c.bg,c.cls].join("|"));
    seen.set(r.name, sig);
    row.querySelectorAll(".lane").forEach((d,k)=>{
      d.classList.remove("flash");
      if(old && old.get(r.name)?.[k]!==sig[k]) d.classList.add("flash");
    });
    return row;
  }));
  host._seen=seen;
}
function header(n, label){
  return {name:"", cells:Array.from({length:n},(_,i)=>({t:(label||"lane")+" "+i, cls:"head"}))};
}

/* ---- stepper: Back / Next / Play over a list of steps ---- */
/* Give the changing parts of a step-through diagram the height of their tallest step,
   so the buttons stay put while clicking through. Re-measured when the width or font size changes. */
function holdHeight(host, parts, count, show, current){
  let key="";
  function measure(){
    const k=host.clientWidth+"/"+getComputedStyle(host).fontSize;
    if(k===key || !host.clientWidth) return; key=k;
    const tall=parts.map(()=>0), keep=current();
    parts.forEach(p=>p.style.minHeight="");
    for(let s=0;s<count;s++){ show(s); parts.forEach((p,n)=>tall[n]=Math.max(tall[n],p.getBoundingClientRect().height)); }
    show(keep);
    parts.forEach((p,n)=>{ p.style.boxSizing="border-box"; p.style.minHeight=Math.ceil(tall[n])+"px"; });
  }
  measure();
  new ResizeObserver(measure).observe(host);
}

function stepper(host, title, steps){
  host.classList.add("viz");
  host.dataset.day = host.dataset.day || 9999;   /* intrinsic notes are not tied to a day */
  const head = el("div","vtitle", title);
  const stage = el("div","vstage");
  const code = el("div","vlist"), say = el("div","vsay"), rows = el("div","vrows");
  stage.append(code, rows, say);
  /* every instruction stays visible, like a source view in a debugger.
     A step marked "part" works on one piece of the next step's line: it shares that line,
     and everything outside the piece is dimmed. */
  const lineOf=[]; const lines=[], first=[];
  steps.forEach((s,k)=>{
    if(k>0 && steps[k-1].part){ lineOf[k]=lineOf[k-1]; return; }
    const b=el("button","vline"), t=el("span"); b.type="button"; b.append(t);
    const n=lines.length; b.onclick=()=>{ stop(); i=first[n]; draw(); };
    code.append(b); lines.push(b); first.push(k); lineOf[k]=n;
  });
  const bar = el("div","vbar");
  const back = el("button","", "‹ Back"), next = el("button","primary","Next ›"), play = el("button","","▶ Play"), pos = el("span","vpos");
  bar.append(back,next,play);
  if(steps.some(s=>s.r||s.w)) bar.append(legend());
  bar.append(pos);
  host.append(head, stage, bar);
  let i=0, timer=null;
  function draw(){
    const s=steps[i];
    lines.forEach((b,k)=>{
      const on=k===lineOf[i], x=on ? s : steps[first[k]];
      b.classList.toggle("cur", on);
      b.setAttribute("aria-current", on?"step":"false");
      let html;
      if(on && x.part){
        const at=x.code.indexOf(x.part), pre=x.code.slice(0,at), post=x.code.slice(at+x.part.length);
        html=`<span class="vdim">${markCode(pre,x.r,x.w)}</span>${markCode(x.part,x.r,x.w)}<span class="vdim">${markCode(post,x.r,x.w)}</span>`;
      } else html = on ? markCode(x.code, x.r, x.w) : esc(x.code);
      b.firstChild.innerHTML = (host._wrap || symWrap)(html);
    });
    say.innerHTML=s.say;
    const marks=rowMarks(s.r, s.w);
    rows.replaceChildren(...s.rows.map(x=> x.draw ? x.draw() : rowEl(x, marks.get(x.name))));
    pos.textContent=`step ${i+1} of ${steps.length}`;
    back.disabled = i===0; next.disabled = i===steps.length-1;
  }
  function stop(){ clearInterval(timer); timer=null; play.textContent="▶ Play"; }
  back.onclick=()=>{ stop(); if(i>0){i--;draw();} };
  next.onclick=()=>{ stop(); if(i<steps.length-1){i++;draw();} };
  play.onclick=()=>{
    if(timer){ stop(); return; }
    if(i===steps.length-1){ i=0; draw(); }
    play.textContent="❚❚ Pause";
    timer=setInterval(()=>{ if(i<steps.length-1){ i++; draw(); } else stop(); }, 900);
  };
  draw();
  holdHeight(host, [rows, say], steps.length, k=>{ i=k; draw(); }, ()=>i);
}

/* ======== 1. scalar vs wide ======== */
function vizAdd(host){
  const a=[10,20,30,40], b=[1,2,3,4], sum=a.map((x,k)=>x+b[k]);
  const base=[header(4), {name:"a", cells:a.map(x=>num(x))}, {name:"b", cells:b.map(x=>num(x))}];
  const res=(n)=>({name:"result", fresh:true, cells:sum.map((x,k)=> k<n ? num(x) : none())});
  const steps=[{code:"// four pairs of numbers to add", say:"Ordinary (scalar) code handles one pair per instruction.", rows:[...base, res(0)]}];
  for(let k=0;k<4;k++) steps.push({code:`result[${k}] = a[${k}] + b[${k}];`, say:`Scalar: <b>${k+1}</b> add instruction${k?"s":""} so far.`, rows:[...base, res(k+1)], r:[[`a[${k}]`,"a",[k]],[`b[${k}]`,"b",[k]]], w:[[`result[${k}]`,"result",[k]]]});
  steps.push({code:"__m128 Result = _mm_add_ps(A, B);", r:[["A","a"],["B","b"]], w:[["Result","Result"]], say:"Wide: <b>one</b> instruction fills all four lanes at the same time. That is the whole idea of SIMD: <i>single instruction, multiple data</i>.",
    rows:[...base, {name:"Result", fresh:true, cells:sum.map(x=>num(x))}]});
  stepper(host, "One instruction, four answers", steps);
}

/* ======== 2. getting pixel coordinates into a register ======== */
function vizSet(host){
  const XI=16, OriginX=13.5;
  const xs=[0,1,2,3].map(k=>XI+k);
  const dx=xs.map(x=>x-OriginX);
  const fb={name:"screen pixels", cells:xs.map(x=>num("x = "+x,"mem"))};
  stepper(host, "Loading four pixel positions (XI = 16)", [
    {code:"// the loop now advances four pixels at a time: XI += 4", say:"One trip through the loop owns these four neighbouring pixels.", rows:[header(4), fb]},
    {code:"__m128 PixelPx = _mm_set_ps(XI + 3, XI + 2, XI + 1, XI + 0);", r:[["XI + 3, XI + 2, XI + 1, XI + 0","as typed"]], w:[["PixelPx","PixelPx"]], say:"The trap: you write the arguments <b>highest lane first</b>. The 19 you typed first lands in lane 3. Casey checks this in the debugger on day 115.",
      rows:[{name:"as typed", cells:[...xs].reverse().map(x=>num(x,"mem"))}, header(4), {name:"PixelPx", fresh:true, cells:xs.map(x=>num(x))}]},
    {code:"__m128 PixelPy = _mm_set1_ps(Y);   // Y = 7", r:[["Y",null]], w:[["PixelPy","PixelPy"]], say:"<code>set1</code> copies one value into every lane. All four pixels are on the same row, so they share Y.",
      rows:[header(4), {name:"PixelPx", cells:xs.map(x=>num(x))}, {name:"PixelPy", fresh:true, cells:[7,7,7,7].map(x=>num(x))}]},
    {code:"__m128 dx = _mm_sub_ps(PixelPx, Originx_4x);   // Originx = 13.5", r:[["PixelPx","PixelPx"],["Originx_4x","Originx_4x"]], w:[["dx","dx"]], say:"Constants get broadcast into all lanes once, before the loop. Then the math reads like the scalar version, four at a time.",
      rows:[header(4), {name:"PixelPx", cells:xs.map(x=>num(x))}, {name:"Originx_4x", cells:[0,1,2,3].map(()=>num(OriginX))}, {name:"dx", fresh:true, cells:dx.map(x=>num(x))}]}
  ]);
}

/* ======== 3. unpack: pixels (AoS) -> channels (SoA) ======== */
const PIXELS=[0xFFD04020, 0xFF30A050, 0xC02060C8, 0x80F0E0A0];
function vizUnpack(host){
  const mem=[]; PIXELS.forEach(p=>{ [0,8,16,24].forEach((s,k)=>mem.push({t:hex2(p>>>s), cls:"byte "+"bgra"[k]})); });
  const memRow={name:"memory", cells:mem};
  const reg={name:"SampleA", cells:PIXELS.map(px)};
  const ch=(shift)=>PIXELS.map(p=>(p>>>shift)&255);
  const origins={0:["z","z","z","b"], 8:["z","z","z","g"], 16:["z","z","z","r"], 24:["z","z","z","a"]};
  const iso=(shift)=>ch(shift).map(v=>pxFrom(v, origins[shift]));
  const shifted=(shift, org)=>PIXELS.map(p=>pxFrom(p>>>shift, org));
  const steps=[
    {code:"// four pixels, one after another: B G R A | B G R A | ...", say:"This is <b>array of structures</b>: the channels of one pixel sit together. Math wants the opposite, all the reds together. (Bytes are shown in memory order, lowest address first.)", rows:[memRow]},
    {code:"__m128i SampleA = _mm_loadu_si128((__m128i *)Ptr);", r:[["Ptr","memory"]], w:[["SampleA","SampleA"]], say:"One load pulls 16 bytes into a register: one pixel per lane. Inside a lane the bytes read <b>A R G B</b>, most significant first. <i>(For textures Casey must gather the four pixels one by one, since they are not neighbours.)</i>", rows:[memRow, header(4), {...reg, fresh:true}]},
    {code:"Blue = _mm_and_si128(SampleA, MaskFF);", r:[["SampleA","SampleA"],["MaskFF","MaskFF"]], w:[["Blue","Blue"]], say:"AND with <code>000000FF</code> in every lane. Only the lowest byte survives: four blue values.", rows:[header(4), reg, {name:"MaskFF", cells:[0,1,2,3].map(()=>px(0xFF))}, {name:"Blue", fresh:true, cells:iso(0)}]},
    {code:"Green = _mm_and_si128(_mm_srli_epi32(SampleA, 8), MaskFF);", part:"_mm_srli_epi32(SampleA, 8)", r:[["SampleA","SampleA"]], w:[["_mm_srli_epi32",">> 8"]], say:"For green, first slide every lane right by one byte, so green moves into the bottom slot.", rows:[header(4), reg, {name:">> 8", fresh:true, cells:shifted(8,["z","a","r","g"])}]},
    {code:"Green = _mm_and_si128(_mm_srli_epi32(SampleA, 8), MaskFF);", r:[["_mm_srli_epi32",">> 8"],["SampleA",null],["MaskFF","MaskFF"]], w:[["Green","Green"]], say:"…then mask. Same trick for every channel.", rows:[header(4), {name:">> 8", cells:shifted(8,["z","a","r","g"])}, {name:"MaskFF", cells:[0,1,2,3].map(()=>px(0xFF))}, {name:"Green", fresh:true, cells:iso(8)}]},
    {code:"Red = _mm_and_si128(_mm_srli_epi32(SampleA, 16), MaskFF);", part:"_mm_srli_epi32(SampleA, 16)", r:[["SampleA","SampleA"]], w:[["_mm_srli_epi32",">> 16"]], say:"For red, slide every lane right by two bytes.", rows:[header(4), reg, {name:">> 16", fresh:true, cells:shifted(16,["z","z","a","r"])}]},
    {code:"Red = _mm_and_si128(_mm_srli_epi32(SampleA, 16), MaskFF);", r:[["_mm_srli_epi32",">> 16"],["SampleA",null],["MaskFF","MaskFF"]], w:[["Red","Red"]], say:"…then mask: alpha is cleared, red is left.", rows:[header(4), {name:">> 16", cells:shifted(16,["z","z","a","r"])}, {name:"MaskFF", cells:[0,1,2,3].map(()=>px(0xFF))}, {name:"Red", fresh:true, cells:iso(16)}]},
    {code:"Alpha = _mm_and_si128(_mm_srli_epi32(SampleA, 24), MaskFF);", part:"_mm_srli_epi32(SampleA, 24)", r:[["SampleA","SampleA"]], w:[["_mm_srli_epi32",">> 24"]], say:"For alpha, slide every lane right by three bytes. The shift fills the top with zeros, so only alpha is left.", rows:[header(4), reg, {name:">> 24", fresh:true, cells:shifted(24,["z","z","z","a"])}]},
    {code:"Alpha = _mm_and_si128(_mm_srli_epi32(SampleA, 24), MaskFF);", r:[["_mm_srli_epi32",">> 24"],["SampleA",null],["MaskFF","MaskFF"]], w:[["Alpha","Alpha"]], say:"The mask changes nothing here, since the shift already cleared the other bytes. The code masks anyway, the same as for the other channels.", rows:[header(4), {name:">> 24", cells:shifted(24,["z","z","z","a"])}, {name:"MaskFF", cells:[0,1,2,3].map(()=>px(0xFF))}, {name:"Alpha", fresh:true, cells:iso(24)}]},
    ...[["b","Blue",0],["g","Green",8],["r","Red",16],["a","Alpha",24]].map(([c,src,shift],k,all)=>({
      code:`__m128 TexelA${c} = _mm_cvtepi32_ps(${src});`, r:[[src,src]], w:[[`TexelA${c}`,`TexelA${c}`]],
      say: k===0 ? "Convert each channel to float, blue first." : k<3 ? ["","Green.","Red."][k]
         : "Alpha. Now you have <b>structure of arrays</b>: one register per channel, one lane per pixel. All the colour math now runs four-wide with no further shuffling.",
      rows:[header(4,"pixel"), {name:src, cells:iso(shift)}, ...all.slice(0,k+1).map(([cc,,s],n)=>({name:`TexelA${cc}`, fresh:n===k, cells:ch(s).map(v=>num(v+".0","chan "+cc))}))]})),
  ];
  stepper(host, "Unpacking: from pixels to channels", steps);
}

/* ======== 4. pack: channels -> pixels ======== */
function vizPack(host){
  const R=PIXELS.map(p=>(p>>>16)&255), G=PIXELS.map(p=>(p>>>8)&255), B=PIXELS.map(p=>p&255), A=PIXELS.map(p=>p>>>24);
  const o={r:["z","z","z","r"], g:["z","z","z","g"], b:["z","z","z","b"], a:["z","z","z","a"]};
  const ints=(arr,k)=>arr.map(v=>pxFrom(v,o[k]));
  const sr=R.map(v=>pxFrom((v<<16)>>>0,["z","r","z","z"])), sg=G.map(v=>pxFrom((v<<8)>>>0,["z","z","g","z"])),
        sb=ints(B,"b"), sa=A.map(v=>pxFrom((v<<24)>>>0,["a","z","z","z"]));
  const blended=[["r",R],["g",G],["b",B],["a",A]].map(([c,V])=>({name:`Blended${c}`, cells:V.map(v=>num(v+".0","chan "+c))}));
  const rg=R.map((v,j)=>pxFrom(((v<<16)|(G[j]<<8))>>>0,["z","r","g","z"])), ba=A.map((v,j)=>pxFrom(((v<<24)|B[j])>>>0,["a","z","z","b"]));
  stepper(host, "Packing: from channels back to pixels", [
    {code:"// after blending: one float register per channel", say:"The reverse problem. The screen wants <code>AARRGGBB</code> pixels.",
      rows:[header(4,"pixel"), {name:"Blendedr", cells:R.map(v=>num(v+".0","chan r"))}, {name:"Blendedg", cells:G.map(v=>num(v+".0","chan g"))}, {name:"Blendedb", cells:B.map(v=>num(v+".0","chan b"))}, {name:"Blendeda", cells:A.map(v=>num(v+".0","chan a"))}]},
    ...["r","g","b","a"].map((c,k)=>{ const made=["r","g","b","a"].slice(0,k+1);
      return {code:`__m128i Int${c} = _mm_cvtps_epi32(Blended${c});`, r:[[`Blended${c}`,`Blended${c}`]], w:[[`Int${c}`,`Int${c}`]],
        say: k===0 ? "Round to integers, one channel at a time. Each value lands in the bottom byte of its lane." : ["","Green, the same way.","Blue.","Alpha."][k],
        rows:[header(4), ...blended, ...made.map((m,n)=>({name:`Int${m}`, fresh:n===k, cells:ints([R,G,B,A][n],m)}))]}; }),
    {code:"__m128i Sr = _mm_slli_epi32(Intr, 16);", r:[["Intr","Intr"]], w:[["Sr","Sr"]], say:"Now move each channel to the byte where a pixel keeps it. Red goes up two bytes.",
      rows:[header(4), {name:"Intr", cells:ints(R,"r")}, {name:"Sr", fresh:true, cells:sr}]},
    {code:"__m128i Sg = _mm_slli_epi32(Intg, 8);", r:[["Intg","Intg"]], w:[["Sg","Sg"]], say:"Green goes up one byte.",
      rows:[header(4), {name:"Intg", cells:ints(G,"g")}, {name:"Sr", cells:sr}, {name:"Sg", fresh:true, cells:sg}]},
    {code:"__m128i Sb = Intb;", r:[["Intb","Intb"]], w:[["Sb","Sb"]], say:"Blue is already in the bottom byte, where a pixel keeps it. No shift: the value is just copied.",
      rows:[header(4), {name:"Intb", cells:ints(B,"b")}, {name:"Sr", cells:sr}, {name:"Sg", cells:sg}, {name:"Sb", fresh:true, cells:sb}]},
    {code:"__m128i Sa = _mm_slli_epi32(Inta, 24);", r:[["Inta","Inta"]], w:[["Sa","Sa"]], say:"Alpha goes up three bytes, to the top.",
      rows:[header(4), {name:"Inta", cells:ints(A,"a")}, {name:"Sr", cells:sr}, {name:"Sg", cells:sg}, {name:"Sb", cells:sb}, {name:"Sa", fresh:true, cells:sa}]},
    {code:"__m128i Out = _mm_or_si128(_mm_or_si128(Sr, Sg), _mm_or_si128(Sb, Sa));", part:"_mm_or_si128(Sr, Sg)", r:[["Sr","Sr"],["Sg","Sg"]], w:[["_mm_or_si128","Sr | Sg"]], say:"OR them together, starting with red and green. The bytes don’t overlap, so OR just combines them.",
      rows:[header(4), {name:"Sr", cells:sr}, {name:"Sg", cells:sg}, {name:"Sr | Sg", fresh:true, cells:rg}]},
    {code:"__m128i Out = _mm_or_si128(_mm_or_si128(Sr, Sg), _mm_or_si128(Sb, Sa));", part:"_mm_or_si128(Sb, Sa)", r:[["Sb","Sb"],["Sa","Sa"]], w:[["_mm_or_si128","Sb | Sa"]], say:"Blue and alpha, the same way. This OR does not need the first one’s result, so the processor can do both at the same time.",
      rows:[header(4), {name:"Sb", cells:sb}, {name:"Sa", cells:sa}, {name:"Sr | Sg", cells:rg}, {name:"Sb | Sa", fresh:true, cells:ba}]},
    {code:"__m128i Out = _mm_or_si128(_mm_or_si128(Sr, Sg), _mm_or_si128(Sb, Sa));", r:[["Sr","Sr | Sg"],["Sg","Sr | Sg"],["Sb","Sb | Sa"],["Sa","Sb | Sa"]], w:[["Out","Out"]], say:"The outer OR joins the two halves: four finished pixels in one register, ready for one store. The pairing of the ORs is a viewer’s suggestion.",
      rows:[header(4), {name:"Sr | Sg", cells:rg}, {name:"Sb | Sa", cells:ba}, {name:"Out", fresh:true, cells:PIXELS.map(px)}]}
  ]);
}

/* ======== 5. the write mask: an if without a branch (live) ======== */
function vizMask(host){
  host.classList.add("viz");
  host.append(el("div","vtitle","An “if” without a branch: drag the sprite’s edges"));
  const ctl=el("div","vsliders");
  ctl.innerHTML=`<label>left edge <input type="range" min="15" max="20" step="0.5" value="16.5"></label><label>right edge <input type="range" min="15" max="20" step="0.5" value="18.5"></label>`;
  const rows=el("div","vrows"), say=el("div","vsay");
  const roles=[[["WriteMask","WriteMask"],["Out","Out (new)"],["OriginalDest","OriginalDest"]], [["MaskedOut","MaskedOut"]]];
  const marks=rowMarks(...roles);
  const stage=el("div","vstage"); stage.append(el("div","vcode",symWrap(markCode("MaskedOut = _mm_or_si128(_mm_and_si128(WriteMask, Out), _mm_andnot_si128(WriteMask, OriginalDest));", ...roles))), rows, say);
  host.dataset.day = 9999;   /* intrinsic notes are not tied to a day */
  const foot=el("div","vbar"); foot.append(legend());
  host.append(ctl, stage, foot);
  const [l,r]=ctl.querySelectorAll("input");
  const xs=[16,17,18,19], sprite="#e8893a", bg="#35527a";
  const sw=(c,t)=>({t, cls:"swatch", bg:c});
  function draw(){
    const lo=+l.value, hi=+r.value;
    const inside=xs.map(x=>x>=lo && x<=hi);
    liveRows(rows, [
      {name:"pixel x", cells:xs.map(x=>num(x,"head"))},
      {name:"Out (new)", cells:xs.map(()=>sw(sprite,"sprite"))},
      {name:"OriginalDest", cells:xs.map(()=>sw(bg,"ground"))},
      {name:"x ≥ left", cells:xs.map(x=>num(x>=lo?"FFFFFFFF":"00000000", x>=lo?"on":"off"))},
      {name:"x ≤ right", cells:xs.map(x=>num(x<=hi?"FFFFFFFF":"00000000", x<=hi?"on":"off"))},
      {name:"WriteMask", cells:inside.map(v=>num(v?"FFFFFFFF":"00000000", v?"on":"off"))},
      {name:"Out & mask", cells:inside.map(v=>v?sw(sprite,"sprite"):num("0","off"))},
      {name:"Dest & ~mask", cells:inside.map(v=>!v?sw(bg,"ground"):num("0","off"))},
      {name:"MaskedOut", cells:inside.map(v=>v?sw(sprite,"sprite"):sw(bg,"ground"))}
    ], marks);
    const n=inside.filter(Boolean).length;
    say.innerHTML=`All four lanes run the full pixel math, even the ${4-n} that ${4-n===1?"is":"are"} outside. The mask then decides which results are kept. The store always writes four pixels.`;
  }
  l.oninput=r.oninput=draw; draw();
}

/* ======== 6. audio: interleave and saturate ======== */
function vizAudio(host){
  const L=[100,200,300,40000], R=[-100,-200,-300,-400];
  const sat=v=>Math.max(-32768,Math.min(32767,v));
  const c=(v,k)=>num(v,"chan "+k);
  const LR0=[c(L[0],"r"),c(R[0],"b"),c(L[1],"r"),c(R[1],"b")], LR1=[c(L[2],"r"),c(R[2],"b"),c(L[3],"r"),c(R[3],"b")];
  const base=[header(4), {name:"L", cells:L.map(v=>c(v,"r"))}, {name:"R", cells:R.map(v=>c(v,"b"))}];
  stepper(host, "The mixer’s last step: interleave left and right", [
    {code:"// mixed as two separate float buffers, converted to 32-bit ints", say:"The sound card wants <code>L R L R …</code> as 16-bit integers. One value here, 40000, is too loud to fit.", rows:base},
    {code:"__m128i LR0 = _mm_unpacklo_epi32(L, R);", r:[["L","L",[0,1]],["R","R",[0,1]]], w:[["LR0","LR0"]], say:"Weave together the <b>low</b> halves.", rows:[...base, {name:"LR0", fresh:true, cells:LR0}]},
    {code:"__m128i LR1 = _mm_unpackhi_epi32(L, R);", r:[["L","L",[2,3]],["R","R",[2,3]]], w:[["LR1","LR1"]], say:"Weave together the <b>high</b> halves.", rows:[...base, {name:"LR0", cells:LR0}, {name:"LR1", fresh:true, cells:LR1}]},
    {code:"__m128i S01 = _mm_packs_epi32(LR0, LR1);", r:[["LR0","LR0"],["LR1","LR1"]], w:[["S01","S01"]], say:"Squeeze eight 32-bit values into eight 16-bit ones. <b>Saturation</b> clamps 40000 to 32767 for free, so no clamping code is needed.",
      rows:[{name:"LR0", cells:LR0}, {name:"LR1", cells:LR1}, {name:"S01", fresh:true, cells:[L[0],R[0],L[1],R[1],L[2],R[2],L[3],R[3]].map((v,k)=>num(sat(v),"chan "+(k%2?"b":"r")+(sat(v)!==v?" hot":"")))}]}
  ]);
}

/* ======== 7. AoS vs SoA memory layout ======== */
function vizLayout(host){
  const aos=[], soa=[];
  for(let i=0;i<4;i++) "xyz".split("").forEach((a,k)=>aos.push({t:a+i, cls:"chan "+"rgb"[k]}));
  "xyz".split("").forEach((a,k)=>{ for(let i=0;i<4;i++) soa.push({t:a+i, cls:"chan "+"rgb"[k]}); });
  const loaded=(arr)=>arr.map((c,i)=> i<4 ? {...c, cls:c.cls+" hot"} : {...c, cls:c.cls+" dim"});
  stepper(host, "Where the data sits decides what one load can grab", [
    {code:"struct particle { f32 x, y, z; };  particle P[4];", say:"<b>Array of structures.</b> One 4-wide load grabs <code>x0 y0 z0 x1</code>: a mix that no single piece of math wants.", rows:[{name:"memory", cells:loaded(aos)}]},
    {code:"struct particles { __m128 Px, Py, Pz; };", say:"<b>Structure of arrays.</b> The same load grabs four x’s. Add four x velocities with one instruction and you are done. This is how the particle system is laid out on day 337.", rows:[{name:"memory", cells:loaded(soa)}]}
  ]);
}

/* ======== 8. ray vs box: four rays and one box, or one ray and four boxes (live) ======== */
function vizRays(host){
  host.classList.add("viz");
  host.append(el("div","vtitle","Ray against box, four at a time (flattened to 2D)"));
  const ctl=el("div","vmodes");
  ctl.innerHTML=`<button type="button" data-m="rays">4 rays × 1 box <small>days 431–597</small></button><button type="button" data-m="boxes">1 ray × 4 boxes <small>days 598–664</small></button><label>aim <input type="range" min="-30" max="30" step="1" value="0"></label>`;
  const stage=el("div","vstage"), code=el("div","vcode"), scene=el("div"), rows=el("div","vrows"), say=el("div","vsay");
  stage.append(code, scene, rows, say);
  host.append(ctl, stage);
  const aim=ctl.querySelector("input"), buttons=[...ctl.querySelectorAll("button")];
  const O={x:40,y:130}, COL=["#d9622b","#2f7d45","#2f5fb0","#8e44ad"];
  const ONE={x0:330,x1:420,y0:72,y1:188};
  const FOUR=[{x0:430,x1:490,y0:100,y1:160},{x0:230,x1:290,y0:112,y1:172},{x0:150,x1:210,y0:30,y1:80},{x0:320,x1:380,y0:180,y1:235}];
  let mode="rays";
  /* the same arithmetic as the slab test in the code, one lane at a time */
  function slab(d, b){
    const ax=(b.x0-O.x)/d.x, bx=(b.x1-O.x)/d.x, ay=(b.y0-O.y)/d.y, by=(b.y1-O.y)/d.y;
    const tMin=Math.max(Math.min(ax,bx), Math.min(ay,by)), tMax=Math.min(Math.max(ax,bx), Math.max(ay,by));
    return {tMin, tMax, hit: tMin>0 && tMin<tMax};
  }
  const dir=deg=>({x:Math.cos(deg*Math.PI/180), y:Math.sin(deg*Math.PI/180)});
  function draw(){
    const a=+aim.value, four=mode==="rays";
    const dirs=[0,1,2,3].map(i=>dir(four ? a+[-21,-7,7,21][i] : a));
    const boxes=[0,1,2,3].map(i=>four ? ONE : FOUR[i]);
    const r=dirs.map((d,i)=>slab(d,boxes[i]));
    let best=-1; r.forEach((h,i)=>{ if(h.hit && (best<0 || h.tMin<r[best].tMin)) best=i; });

    let s=`<svg class="rscene" viewBox="0 0 540 260" role="img" aria-label="${four?"Four rays and one box":"One ray and four boxes"}">`;
    (four?[ONE]:FOUR).forEach((b,i)=>{
      const c=four?"var(--muted)":COL[i], lit=four ? r.some(h=>h.hit) : r[i].hit;
      s+=`<rect x="${b.x0}" y="${b.y0}" width="${b.x1-b.x0}" height="${b.y1-b.y0}" style="fill:${c};fill-opacity:${lit?.22:.06};stroke:${c};stroke-width:1.5"/>`;
      s+=`<text x="${(b.x0+b.x1)/2}" y="${b.y0+16}" text-anchor="middle" style="fill:${c}">${four?"the box":"box "+i}</text>`;
    });
    (four?[0,1,2,3]:[0]).forEach(i=>{
      const d=dirs[i], hit=four ? r[i].hit : best>=0, t=hit ? r[four?i:best].tMin : 520;
      const x=O.x+d.x*t, y=O.y+d.y*t, c=four?COL[i]:"var(--fg)";
      s+=`<line x1="${O.x}" y1="${O.y}" x2="${x}" y2="${y}" style="stroke:${c};stroke-width:2;${hit?"":"stroke-dasharray:5 5"}"/>`;
      if(hit) s+=`<circle cx="${x}" cy="${y}" r="4.5" style="fill:${c}"/>`;
      if(four) s+=`<text x="${O.x+d.x*120}" y="${O.y+d.y*120-4}" style="fill:${c}">${i}</text>`;
    });
    s+=`<circle cx="${O.x}" cy="${O.y}" r="5" style="fill:var(--fg)"/></svg>`;
    scene.innerHTML=s;

    const same=v=>[0,1,2,3].map(()=>num(v,"same"));
    const t=v=>num(isFinite(v)?Math.round(v):"—");
    liveRows(rows, [
      header(4),
      {name:"RayD.x", cells: four ? dirs.map(d=>num(d.x.toFixed(2))) : same(dirs[0].x.toFixed(2))},
      {name:"RayD.y", cells: four ? dirs.map(d=>num(d.y.toFixed(2))) : same(dirs[0].y.toFixed(2))},
      {name:"BoxMin.x", cells: four ? same(ONE.x0) : boxes.map(b=>num(b.x0))},
      {name:"BoxMin.y", cells: four ? same(ONE.y0) : boxes.map(b=>num(b.y0))},
      {name:"tMin (enter)", cells:r.map(h=>t(h.tMin))},
      {name:"tMax (leave)", cells:r.map(h=>t(h.tMax))},
      {name:"Mask (hit?)", cells:r.map(h=>num(h.hit?"FFFFFFFF":"00000000", h.hit?"on":"off"))},
      {name:"tRay", cells:r.map((h,i)=>num(h.hit?Math.round(h.tMin):"max", !four&&i===best?"hot":""))}
    ]);
    const n=r.filter(h=>h.hit).length;
    code.textContent = four ? "v3_4x BoxMin = V3_4x(Box->BoxMin);   // one box, copied into every lane" : "v3_4x BoxMin = Leaf.BoxMin;          // four different boxes, already side by side";
    say.innerHTML = four
      ? `<b>${n} of 4 rays</b> hit. The box is the same in every lane (dotted); the rays differ. Each lane keeps its own distance, so the lanes never need to look at each other.`
      : (best<0 ? "The ray misses all four boxes." : `The ray hits <b>${n} of 4 boxes</b>. The ray is the same in every lane (dotted); the boxes differ. Only the nearest hit counts, <b>lane ${best}</b>, so one extra step has to compare the lanes with each other.`);
    buttons.forEach(b=>b.setAttribute("aria-pressed", b.dataset.m===mode));
  }
  buttons.forEach(b=>b.onclick=()=>{ mode=b.dataset.m; draw(); });
  aim.oninput=draw; draw();
}

/* ======== 8b. one ray, four boxes: which lane is nearest (days 599–664) ======== */
function vizPick(host){
  host.classList.add("viz"); host.dataset.day = 664;
  host.append(el("div","vtitle","Picking the nearest of four hits: Mask, minpos, shuffle"));
  const ctl=el("div","vmodes");
  ctl.innerHTML=`<button type="button" data-m="a">one clear winner</button><button type="button" data-m="b">origin inside a box</button><button type="button" data-m="c">two hits 0.3% apart</button>`;
  const inner=el("div");
  host.append(ctl, inner);
  const BIG=3.4028234663852886e38;
  const SC={
    a:{tMin:[2.310,0.840,1.650,0.900], tMax:[3.0,1.9,2.4,0.7]},
    b:{tMin:[2.310,0.840,-0.400,0.900], tMax:[3.0,1.9,0.6,0.7]},
    c:{tMin:[1.504,1.500,3.200,2.000], tMax:[2.5,2.4,4.0,1.5]}
  };
  const f32=new Float32Array(1), u32=new Uint32Array(f32.buffer);
  const hi=v=>{ f32[0]=v; return u32[0]>>>16; };
  const hx=n=>n.toString(16).toUpperCase().padStart(4,"0");
  const fl=v=>v>=1e30?"3.4e38":v.toFixed(3);
  const lanes=a=>a.map(x=>num(x));
  function build(mode){
    const {tMin,tMax}=SC[mode];
    const mask=[0,1,2,3].map(i=>tMin[i]<tMax[i] && tMax[i]>0);
    const tRay0=[BIG,BIG,BIG,BIG];
    const tRay=tMin.map((t,i)=>mask[i]?t:BIG);
    const clamp=tRay.map(t=>Math.max(t,0));
    const h=clamp.map(hi);
    let min=0xFFFF, idx=0; h.forEach((v,i)=>{ if(v<min){ min=v; idx=i; } });   /* lowest index wins a tie, as in the instruction */
    const nearest=tRay.reduce((b,t,i)=>t<tRay[b]?i:b,0);
    const winner=tRay[idx];
    const H=header(4);
    const rTMin={name:"tMin", cells:tMin.map(t=>num(fl(t)))}, rTMax={name:"tMax", cells:tMax.map(t=>num(fl(t)))};
    const rMask={name:"Mask", fresh:true, cells:mask.map(m=>num(m?"FFFFFFFF":"00000000", m?"on":"off"))};
    const rTRay0={name:"tRay", cells:tRay0.map(t=>num(fl(t)))};
    const rTRay={name:"tRay", fresh:true, cells:tRay.map(t=>num(fl(t)))};
    const rClamp={name:"tClampedCompare", fresh:true, cells:clamp.map(t=>num(fl(t)))};
    const rHComp={name:"HComp", fresh:true, cells:h.map((v,i)=>num(hx(v), i===idx?"hot":""))};
    const rMin={name:"MinTest", fresh:true, cells:[num(hx(min),"hot"), num(idx,"hot"), num(0), num(0)]};
    const rIdx={name:"ShuffleIndex", fresh:true, cells:[num(idx,"hot")]};
    const rShuf={name:"Shuffler", fresh:true, cells:[0,1,2,3].map(()=>num([0,1,2,3].map(k=>idx*4+k).join(" ")))};
    const rOut={name:"tRay", fresh:true, cells:[0,1,2,3].map(()=>num(fl(winner),"hot"))};
    const tie=h.filter(v=>v===min).length>1, wrong=idx!==nearest;
    const steps=[
      {code:"f32_4x Mask = (tMin < tMax) & (tMax > ZeroF32_4x()) & (tMin < tRay);", r:[["tMin","tMin"],["tMax","tMax"],["tRay","tRay"]], w:[["Mask","Mask"]],
        say:`One ray against the four boxes of one leaf: lane <i>i</i> is box <i>i</i>. A lane is a hit when the ray enters before it leaves, leaves after the origin, and enters nearer than the best so far (<code>tRay</code> starts at the largest float). ${mask.filter(Boolean).length} of 4 lanes hit.`,
        rows:[H,rTMin,rTMax,rTRay0,rMask]},
      {code:"tRay = Select(tRay, Mask, tMin);", r:[["Mask","Mask"],["tMin","tMin"]], w:[["tRay","tRay"]],
        say:"Select keeps the old <code>tRay</code> where the mask is off and takes <code>tMin</code> where it is on, the same and / andnot / or as on day 118.",
        rows:[H,rTMin,rMask,rTRay]},
      {code:"f32_4x tClampedCompare = Max(tRay, ZeroF32_4x());", r:[["tRay","tRay"]], w:[["tClampedCompare","tClampedCompare"]],
        say:`A box that contains the ray’s origin has a negative <code>tMin</code>. Clamping it to zero keeps it from comparing as a huge number in the next step. Casey’s comment on this, in the code, says the clamp is the only handling of that case that turned out to be needed.${mode==="b"?" Lane 2 is such a box here.":""}`,
        rows:[H,rTRay,rClamp]},
      {code:"__m128i HComp = _mm_shuffle_epi8(_mm_castps_si128(tClampedCompare.P), *(__m128i *)HCompShuffler);", r:[["tClampedCompare","tClampedCompare"]], w:[["HComp","HComp"]],
        say:`The byte list <code>{2, 3, 6, 7, 10, 11, 14, 15, …}</code> takes the upper 16 bits of each float, as hexadecimal below. For positive floats the upper half sorts in the same order as the whole number, but it keeps only the exponent and the first 7 bits of the mantissa. Elements 4–7 repeat element 0.`,
        rows:[H,rClamp,rHComp]},
      {code:"__m128i MinTest = _mm_minpos_epu16(HComp);", r:[["HComp","HComp"]], w:[["MinTest","MinTest"]],
        say:`<code>_mm_minpos_epu16</code> finds the smallest of eight unsigned 16-bit elements. Of the result’s elements, 0 is that value and 1 is its position. On a tie the lowest position is returned.${tie?" Here two elements are equal, so the lower lane wins.":""}`,
        rows:[H,rHComp,rMin]},
      {code:"int ShuffleIndex = _mm_extract_epi16(MinTest, 1);", r:[["MinTest","MinTest",[1]]], w:[["ShuffleIndex","ShuffleIndex"]],
        say:"Element 1 holds the position. On day 599 the code asked for element 2, which is always zero; day 607 changed it to 1.",
        rows:[H,rMin,rIdx]},
      {code:"Shuffler = *(__m128i *)ShuffleTable[ShuffleIndex];", r:[["ShuffleIndex","ShuffleIndex"]], w:[["Shuffler","Shuffler"]],
        say:`Row <i>${idx}</i> of <code>ShuffleTable</code> tells every lane to read bytes ${idx*4}–${idx*4+3}, the four bytes of lane ${idx}.`,
        rows:[H,rIdx,rShuf]},
      {code:"tRay = PShufB(tRay, Shuffler);", r:[["tRay","tRay"],["Shuffler","Shuffler"]], w:[["tRay","tRay"]],
        say: wrong
          ? `All four lanes now hold lane ${idx}’s distance, ${fl(winner)}. The nearest hit was lane ${nearest}, ${fl(tRay[nearest])}: the 16-bit compare could not tell them apart. A comment in the code, which says the compare may sometimes pick the farther of two close hits, describes this.`
          : `All four lanes now hold lane ${idx}’s distance, ${fl(winner)}, which is the nearest. The colour, the emission and the hit normal are read through the same <code>Shuffler</code>.`,
        rows:[H,rShuf,rOut]}
    ];
    inner.replaceChildren();
    inner.dataset.day=664;
    stepper(inner, "tMin, tMax and tRay for one cell of the grid (made-up numbers; the arithmetic is the code’s)", steps);
  }
  const buttons=[...ctl.querySelectorAll("button")];
  buttons.forEach(b=>b.onclick=()=>{ build(b.dataset.m); buttons.forEach(x=>x.setAttribute("aria-pressed", x===b)); });
  buttons[0].click();
}

/* ======== 9. day 127: aligned chunks and edge clip masks (live) ======== */
function vizClip(host){
  host.classList.add("viz"); host.dataset.day = 9999;   /* intrinsic notes are not tied to a day */
  host.append(el("div","vtitle","Aligned stores: round out to whole chunks, then mask the edges"));
  const ctl=el("div","vmodes");
  ctl.innerHTML=`<button type="button" data-m="127">day 127 code</button><button type="button" data-m="355">with the day 355 fix</button>`+
    `<label>first pixel <input type="range" min="0" max="15" step="1" value="2"></label><label>end <input type="range" min="1" max="16" step="1" value="11"></label>`;
  const stage=el("div","vstage"), code=el("div","vcode"), rows=el("div","vrows"), say=el("div","vsay");
  stage.append(code, rows, say);
  host.append(ctl, stage);
  const [lo,hi]=ctl.querySelectorAll("input"), buttons=[...ctl.querySelectorAll("button")];
  const sprite="#e8893a", bg="#35527a", xs=[...Array(16).keys()];
  let mode="127";
  function draw(e){
    let a=+lo.value, b=+hi.value;
    if(b<=a){ if(e && e.target===lo){ b=a+1; hi.value=b; } else { a=b-1; lo.value=a; } }
    /* the same bookkeeping as the code */
    const start=a&3 ? xs.map(x=>(x&3)>=(a&3)) : xs.map(()=>true);
    const end=b&3 ? xs.map(x=>(x&3)<(b&3)) : xs.map(()=>true);
    const minX=a&~3, maxX=b&3 ? (b&~3)+4 : b, chunks=(maxX-minX)/4;
    const mask=xs.map(x=>{
      if(x<minX || x>=maxX) return null;
      const first=x<minX+4, last=x>=maxX-4;
      if(first) return mode==="355" && chunks===1 ? start[x]&&end[x] : start[x];
      return last ? end[x] : true;
    });
    const inside=x=>x>=a && x<b;
    const leak=xs.filter(x=>mask[x] && !inside(x));
    liveRows(rows, [
      {name:"pixel x", cells:xs.map(x=>num(x,"head"))},
      {name:"FillRect", cells:xs.map(x=>inside(x)?{t:"", cls:"swatch", bg:sprite}:none())},
      {name:"chunk", cells:xs.map(x=>mask[x]===null?none():num((x-minX)>>2))},
      {name:"ClipMask", cells:xs.map(x=>mask[x]===null?none():num(mask[x]?"FF":"00", mask[x]?"on":"off"))},
      {name:"stored", cells:xs.map(x=>mask[x]===null?none():mask[x]?{t:inside(x)?"":"!", cls:"swatch"+(inside(x)?"":" hot"), bg:sprite}:{t:"", cls:"swatch", bg:bg})}
    ]);
    code.innerHTML=symWrap(esc("if(MinX & 3) { StartClipMask = StartClipMasks[MinX & 3]; MinX &= ~3; }\n"+
                     "if(MaxX & 3) { EndClipMask = EndClipMasks[MaxX & 3]; MaxX = (MaxX & ~3) + 4; }"+
                     (mode==="355" ? "\nif((MaxX - MinX) == 4) { StartClipMask = _mm_and_si128(StartClipMask, EndClipMask); }" : "")));
    say.innerHTML = leak.length
      ? `The rectangle fits inside one chunk. The first chunk only gets the <b>start</b> mask, and the end mask is never used, so ${leak.length} pixel${leak.length>1?"s":""} past the end ${leak.length>1?"are":"is"} written (marked !). Try the day 355 fix.`
      : `${chunks} aligned chunk${chunks>1?"s":""}, so every load and store is on a 16-byte boundary. Pixels in a chunk but outside the rectangle are loaded and stored back unchanged (blue). ${mode==="355"&&chunks===1?"The fix ANDs both masks when there is only one chunk.":"Only the first and last chunk need a mask."}`;
    buttons.forEach(x=>x.setAttribute("aria-pressed", x.dataset.m===mode));
  }
  buttons.forEach(x=>x.onclick=()=>{ mode=x.dataset.m; draw(); });
  lo.oninput=hi.oninput=draw; draw();
}

const MAP={add:vizAdd, set:vizSet, unpack:vizUnpack, pack:vizPack, mask:vizMask, audio:vizAudio, layout:vizLayout, rays:vizRays, pick:vizPick, clip:vizClip};
window.VIZ = {stepper};   /* mem_viz.js builds its diagrams on the same stepper */
document.querySelectorAll("[data-viz]").forEach(h=>{ if(MAP[h.dataset.viz]) MAP[h.dataset.viz](h); });
})();
