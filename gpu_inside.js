/* "Inside the GPU": three simplified models. Not measurements of any real chip.
   Art: art_hero.js; without it a stand-in figure is drawn. */
(function(){
"use strict";
const el = (tag, cls, html) => { const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e; };
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const painters=[]; new MutationObserver(()=>painters.forEach(p=>p())).observe(document.documentElement,{attributes:true});
function canvas(w,h){ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; }
function standIn(){ const c=canvas(144,217), g=c.getContext("2d"), dot=(x,y,r,col)=>{ g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }; dot(72,78,38,"#7a4b2a"); dot(72,88,30,"#e8b891"); dot(61,86,4,"#222"); dot(83,86,4,"#222"); return c; }
/* the head, cut to its opaque part */
const head = new Promise(done=>{
  const finish=c=>{ const d=c.getContext("2d").getImageData(0,0,c.width,c.height); let x0=1e9,y0=1e9,x1=0,y1=0;
    for(let y=0;y<d.height;y++) for(let x=0;x<d.width;x++) if(d.data[(y*d.width+x)*4+3]>8){ x0=Math.min(x0,x); x1=Math.max(x1,x+1); y0=Math.min(y0,y); y1=Math.max(y1,y+1); }
    done({w:x1-x0, h:y1-y0, at:(u,v)=>{ const x=x0+Math.floor(u*(x1-x0)), y=y0+Math.floor(v*(y1-y0)); if(x<x0||y<y0||x>=x1||y>=y1) return [0,0,0,0]; const i=(y*d.width+x)*4; return [d.data[i],d.data[i+1],d.data[i+2],d.data[i+3]/255]; }}); };
  const src=window.HERO_ART && HERO_ART.head;
  if(!src) return finish(standIn());
  const im=new Image(); im.onload=()=>{ const c=canvas(im.width,im.height); c.getContext("2d").drawImage(im,0,0); finish(c); }; im.onerror=()=>finish(standIn()); im.src=src;
});
function shell(host,title,height){
  host.classList.add("viz");
  const bar=el("div","vmodes"), cv=el("canvas","gcanvas"), say=el("div","vsay");
  host.append(el("div","vtitle",title), bar, cv, say);
  const s={bar,cv,say,w:0,draw:()=>{}};
  s.paint=()=>{ const w=cv.clientWidth; if(!w) return; const k=devicePixelRatio||1; cv.width=w*k; cv.height=height*k; cv.style.height=height+"px";
    const g=cv.getContext("2d"); g.setTransform(k,0,0,k,0,0); g.font="12px system-ui,Segoe UI,sans-serif"; s.w=w; s.draw(g,w,height); };
  painters.push(s.paint);
  new ResizeObserver(()=>{ if(cv.clientWidth!==s.w) s.paint(); }).observe(cv);
  s.button=(label,on)=>{ const b=el("button","",label); b.onclick=()=>on(b); bar.append(b); return b; };
  s.slider=(label,min,max,value,on)=>{ const l=el("label","",label+" "), i=el("input"); Object.assign(i,{type:"range",min,max,step:1,value}); i.oninput=()=>on(+i.value); l.append(i); bar.append(l); return i; };
  return s;
}

/* ---- quads and helper pixels ---- */
async function quads(host){
  const art=await head, s=shell(host,"Two triangles, cut into quads",330);
  let size=24;
  s.slider("sprite width in pixels",2,48,size,v=>{ size=v; s.paint(); });
  s.draw=(g,w,h)=>{
    const sw=size, sh=Math.max(2,Math.round(size*art.h/art.w)), ox=0.7, oy=0.7;
    const cols=Math.ceil((sw+ox)/2)*2, rows=Math.ceil((sh+oy)/2)*2, cell=Math.min((h-16)/rows,(w-16)/cols), gx=(w-cols*cell)/2, gy=8;
    const inTri=(x,y,t)=>{ const u=(x-ox)/sw, v=(y-oy)/sh; if(u<0||u>=1||v<0||v>=1) return false; return t===0 ? v>=u : v<u; };   /* day 372 strip: split from top left to bottom right */
    const ac=css("--accent"), fg=css("--fg"), rule=css("--rule");
    let lanes=0, covered=0, gone=0; const state=new Map();
    for(const t of [0,1]) for(let qy=0;qy<rows;qy+=2) for(let qx=0;qx<cols;qx+=2){
      const px=[[0,0],[1,0],[0,1],[1,1]].map(([dx,dy])=>({x:qx+dx,y:qy+dy,in:inTri(qx+dx+0.5,qy+dy+0.5,t)}));
      if(!px.some(p=>p.in)) continue;
      lanes+=4;
      px.forEach(p=>{ const k=p.x+","+p.y; if(p.in){ covered++; state.set(k,"in"); } else if(!state.has(k)) state.set(k,"help"); });
    }
    g.clearRect(0,0,w,h);
    for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
      const X=gx+x*cell, Y=gy+y*cell, k=state.get(x+","+y);
      if(k==="in"){ const c=art.at((x+0.5-ox)/sw,(y+0.5-oy)/sh); if(c[3]>0){ g.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${c[3]})`; g.fillRect(X,Y,cell,cell); } else { gone++; g.fillStyle=rule; g.fillRect(X+cell*.3,Y+cell*.3,cell*.4,cell*.4); } }
      if(k==="help"){ g.strokeStyle=ac; g.beginPath(); g.moveTo(X+2,Y+2); g.lineTo(X+cell-2,Y+cell-2); g.moveTo(X+cell-2,Y+2); g.lineTo(X+2,Y+cell-2); g.stroke(); }
    }
    g.strokeStyle=rule; for(let x=0;x<=cols;x+=2){ g.beginPath(); g.moveTo(gx+x*cell,gy); g.lineTo(gx+x*cell,gy+rows*cell); g.stroke(); }
    for(let y=0;y<=rows;y+=2){ g.beginPath(); g.moveTo(gx,gy+y*cell); g.lineTo(gx+cols*cell,gy+y*cell); g.stroke(); }
    g.strokeStyle=fg; g.strokeRect(gx+ox*cell,gy+oy*cell,sw*cell,sh*cell); g.beginPath(); g.moveTo(gx+ox*cell,gy+oy*cell); g.lineTo(gx+(ox+sw)*cell,gy+(oy+sh)*cell); g.stroke();
    s.say.innerHTML=`<b>${lanes}</b> threads run for <b>${covered}</b> covered pixels: ${Math.round(100*(lanes-covered)/lanes)}% of them are only helpers. Helpers are the crosses, and also pixels in the blocks the diagonal crosses: those run once for each triangle, at least one of those times as a helper. ${gone} covered pixels are transparent; with the day 372 shader they end in <code>discard</code> (small squares). Smaller sprites waste a larger share.`;
  };
  s.paint();
}

/* ---- one warp, one branch ---- */
async function lanes(host){
  const art=await head;
  host.classList.add("viz");
  const bar=el("div","vmodes"), top=el("div","wl"), say=el("div","vsay");
  host.append(el("div","vtitle","A warp at the branch"), bar, top, say);
  /* a warp here is eight quads side by side: a strip of 16 × 2 pixels of the head drawn 64 wide */
  const W=64, H=Math.round(W*art.h/art.w);
  const warpAt=(x0,y0)=>({x:x0, y:y0, px:Array.from({length:32},(_,i)=>{ const q=i>>2, x=x0+q*2+(i&1), y=y0+((i>>1)&1); return art.at((x+0.5)/W,(y+0.5)/H); })});
  const find=test=>{ for(let y=Math.floor(H*0.25)*2;y>=0;y-=2) for(let x=0;x<=W-16;x+=2){ const w=warpAt(x,y); if(test(w.px.filter(c=>c[3]>0).length)) return w; } return warpAt(0,0); };
  const PLACES=[["inside the hair",find(n=>n===32)],["across the edge",find(n=>n>8&&n<24)],["outside the head",warpAt(0,0)]];
  /* the day 372 shader as compiled on a card with sRGB textures and targets */
  const LINES=[["TexSample = texture(…, FragUV);","all"],["if(TexSample.a > 0)","all"],["    ResultColor = FragColor*TexSample;","yes"],["else discard;","no"]];
  let place=1;
  const btns=PLACES.map((p,n)=>{ const b=el("button","",p[0]); b.onclick=()=>{ place=n; draw(); }; bar.append(b); return b; });
  const cells=f=>`<div class="wcells">${Array.from({length:32},(_,k)=>f(k)).join("")}</div>`;
  function draw(){
    const w=PLACES[place][1], opaque=w.px.map(c=>c[3]>0), yes=opaque.filter(x=>x).length;
    btns.forEach((b,n)=>b.setAttribute("aria-pressed",n===place));
    let ran=0, filled=0;
    const rows=LINES.map(([src,side])=>{
      const works=k=>side==="all"||(side==="yes")===opaque[k], n=side==="all"?32:side==="yes"?yes:32-yes;
      if(n){ ran++; filled+=n; }
      return `<code class="${n?"":"vdim"}">${src}</code>${cells(k=>`<i class="${n&&works(k)?"work":""}${n?"":" skip"}"></i>`)}<em>${n?n+" of 32":"skipped"}</em>`;
    }).join("");
    top.innerHTML=`<span>the 32 pixels, one per thread</span>${cells(k=>`<i class="px" style="background:${opaque[k]?`rgb(${w.px[k][0]},${w.px[k][1]},${w.px[k][2]})`:"transparent"}"></i>`)}<em></em>${rows}`;
    const why = yes===32 ? "Every pixel has something in it, so no thread needs <code>else</code> and that line is skipped." : yes===0 ? "Every pixel is empty, so no thread needs the line inside the <code>if</code> and it is skipped." : `${yes} pixels have something in them and ${32-yes} are empty, so the warp has to run both sides, one after the other. While one group works, the other waits.`;
    say.innerHTML=`Read downwards: each row is one line of the shader, each column one of the 32 threads. A filled square is a thread working on that line, an empty one is a thread waiting. ${why} <b>${filled}</b> of the ${ran*32} squares in the lines that ran are filled: <b>${Math.round(100*filled/(32*ran))}%</b>. The two <code>#if</code> parts of the listing are left out, since a card with sRGB textures and targets does not compile what is inside them. The sketch fills the warp with eight neighbouring blocks in a row; which blocks really share a warp is up to the chip. A compiler may also turn a branch this short into code that runs both sides for everyone.`;
  }
  draw();
}

/* ---- warp switching on one scheduler ---- */
function sched(host){
  const s=shell(host,"One warp scheduler and the warps it can choose from",300);
  let regs=16, latency=40, shown=1e9, timer=0;
  const BEFORE=4, AFTER=6;
  const resident=()=>Math.min(16, Math.floor(65536/(32*regs)/4));
  function run(){
    const n=resident(), warps=Array.from({length:n},()=>({pc:0,ready:0})), rows=warps.map(()=>[]);
    let t=0, last=-1, busy=0;
    while(warps.some(w=>w.pc<BEFORE+1+AFTER)){
      let pick=-1;
      for(let k=1;k<=n;k++){ const j=(last+k)%n, w=warps[j]; if(w.pc<BEFORE+1+AFTER && w.ready<=t){ pick=j; break; } }
      warps.forEach((w,j)=>rows[j][t]= w.pc>=BEFORE+1+AFTER ? 0 : w.ready>t ? 2 : 1);
      if(pick>=0){ const w=warps[pick]; rows[pick][t]=3; if(w.pc===BEFORE) w.ready=t+latency; w.pc++; last=pick; busy++; }
      t++;
    }
    return {rows,t,busy,n};
  }
  s.slider("registers per thread",4,128,regs,v=>{ regs=v; shown=1e9; s.paint(); });
  s.slider("cycles one texture read takes",1,120,latency,v=>{ latency=v; shown=1e9; s.paint(); });
  s.button("play",()=>{ clearInterval(timer); shown=0; timer=setInterval(()=>{ shown+=Math.max(1,Math.round(run().t/150)); s.paint(); if(shown>=run().t) clearInterval(timer); },60); });
  s.draw=(g,w,h)=>{
    const r=run(), upto=Math.min(shown,r.t), left=58, cw=(w-left-8)/r.t, rh=Math.min(20,(h-28)/r.n);
    const ac=css("--accent"), mu=css("--muted"), rule=css("--rule");
    g.clearRect(0,0,w,h);
    r.rows.forEach((row,j)=>{
      const Y=18+j*rh; g.fillStyle=mu; g.fillText("warp "+(j+1), 6, Y+rh*0.75);
      for(let t=0;t<upto;t++){ const v=row[t]; if(!v) continue; if(v===3){ g.fillStyle=ac; g.fillRect(left+t*cw,Y+1,Math.max(cw,1),rh-2); } else if(v===2){ g.fillStyle=rule; g.fillRect(left+t*cw,Y+rh/2-1,cw+.5,2); } }
    });
    g.fillStyle=mu; g.fillText("time →", left, 12);
    s.say.innerHTML=`This is one of the SM’s four schedulers. At ${regs} registers per thread it has room for <b>${r.n}</b> warps. The scheduler issues something in <b>${r.busy}</b> of ${r.t} cycles (${Math.round(100*r.busy/r.t)}%). Coloured: an instruction is issued. Line: the warp waits for its texture. Blank: ready but not picked, or finished. The sketch splits the SM’s warps evenly among its four schedulers and takes them in turn, which Nvidia’s two pages do not say. It issues one instruction per cycle; Pascal’s schedulers can sometimes issue two. Made-up shader: ${BEFORE} instructions, one texture read, ${AFTER} more.`;
  };
  s.paint();
}
/* ---- the whole journey of one sprite on one clock ----
   A simplified model: the order of the stages follows Nvidia's description, every timing is made up.
   The whole run is worked out once from the two settings, so any cycle can be shown directly. */
async function journey(host){
  const art=await head;
  host.classList.add("viz");
  const bar=el("div","vmodes"), now=el("div","jnow"), body=el("div","jr"), say=el("div","vsay");
  host.append(el("div","vtitle","One sprite, from draw call to screen"), bar, now, body, say);

  /* the sprite, 16 pixels wide, as the two triangles of the day 372 strip */
  const SW=16, SH=Math.max(2,Math.round(SW*art.h/art.w)), OX=0.6, OY=0.6;
  const COLS=Math.ceil((SW+OX)/2)*2, ROWS=Math.ceil((SH+OY)/2)*2;
  const inTri=(x,y,t)=>{ const u=(x+0.5-OX)/SW, v=(y+0.5-OY)/SH; if(u<0||u>=1||v<0||v>=1) return false; return t===0 ? v>=u : v<u; };
  const quads=[];
  for(const t of [0,1]) for(let y=0;y<ROWS;y+=2) for(let x=0;x<COLS;x+=2){
    const px=[[0,0],[1,0],[0,1],[1,1]].map(([dx,dy])=>{ const X=x+dx, Y=y+dy, inside=inTri(X,Y,t), c=art.at((X+0.5-OX)/SW,(Y+0.5-OY)/SH); return {x:X,y:Y,inside,c}; });
    if(px.some(p=>p.inside)) quads.push({x,y,t,px});
  }
  const warps=[]; for(let i=0;i<quads.length;i+=8) warps.push(quads.slice(i,i+8));
  const helpers=quads.reduce((n,q)=>n+q.px.filter(p=>!p.inside).length,0);
  const drawn=quads.reduce((n,q)=>n+q.px.filter(p=>p.inside&&p.c[3]>0).length,0);
  const dropped=quads.reduce((n,q)=>n+q.px.filter(p=>p.inside&&p.c[3]===0).length,0);

  const STEPS=["work out the texture coordinate","ask the texture unit for a colour","test alpha, discard if 0","multiply by FragColor","hand the result on"];
  const RASTER=11, PER=2;   /* the rasterizer starts at this cycle and makes this many quads per cycle */
  let latency=20, slots=4, run, t=0, timer=0;

  function simulate(){
    const W=warps.map((q,j)=>({arrive:RASTER+Math.floor((Math.min(quads.length,8*(j+1))-1)/PER)+1, enter:null, slot:null, issue:[], done:null, out:null}));
    const res=Array(slots).fill(null); let next=0, last=-1, c=W[0].arrive, busy=0, idle=0;
    while(W.some(w=>w.done===null)){
      for(let s=0;s<slots;s++) if(res[s]===null && next<W.length && W[next].arrive<=c){ res[s]=next; W[next].enter=c; W[next].slot=s; next++; }
      let pick=-1;
      for(let k=1;k<=slots;k++){ const s=(last+k)%slots, j=res[s]; if(j===null) continue; const w=W[j], n=w.issue.length;
        const ready = n===0 ? true : n===2 ? c>=w.issue[1]+1+latency : c>w.issue[n-1];
        if(ready){ pick=s; break; } }
      if(pick>=0){ const w=W[res[pick]]; w.issue.push(c); last=pick; busy++; if(w.issue.length===STEPS.length){ w.done=c; res[pick]=null; } }
      else if(res.some(j=>j!==null)) idle++;
      c++;
    }
    /* the render output keeps the order of submission */
    let prev=0; W.forEach(w=>{ w.out=Math.max(w.done+1, prev+2); prev=w.out; });
    return {W, end:prev+1, busy, idle, first:W[0].arrive};
  }

  const panel=(cls,title)=>{ const p=el("div","jp "+cls); p.append(el("div","sprh",title)); body.append(p); return p; };
  const p1=panel("j1","Driver"), p2=panel("j2","Vertex shader"), p3=panel("j3","Rasterizer"), p4=panel("j4","One processor (SM)"), p5=panel("j5","The picture");
  const d1=el("div"), d2=el("div"), c3=el("canvas","gcanvas"), t3=el("div","sprt"), d4=el("div"), c4=el("canvas","gcanvas"), c5=el("canvas","gcanvas"), t5=el("div","sprt");
  p1.append(d1); p2.append(d2); p3.append(c3,t3); p4.append(d4,el("div","jlab","Every cycle so far: a filled mark is an instruction issued, a thin line is waiting. Click or drag to move the clock."),c4); p5.append(c5,t5);

  const button=(label,on)=>{ const b=el("button","",label); b.onclick=on; bar.append(b); return b; };
  const stop=()=>{ clearInterval(timer); timer=0; };
  const go=v=>{ t=Math.max(0,Math.min(run.end,v)); paint(); };
  const play=button("▶ play",()=>{ if(timer){ stop(); paint(); return; } if(t>=run.end) t=0; timer=setInterval(()=>{ go(t+1); if(t>=run.end){ stop(); paint(); } },120); paint(); });
  button("‹ one cycle",()=>{ stop(); go(t-1); });
  button("one cycle ›",()=>{ stop(); go(t+1); });
  const slider=(label,min,max,value,on)=>{ const l=el("label","",label+" "), i=el("input"); Object.assign(i,{type:"range",min,max,step:1,value}); i.oninput=()=>on(+i.value); l.append(i); bar.append(l); return i; };
  const clock=slider("clock",0,1,0,v=>{ stop(); go(v); });
  slider("cycles a texture read takes",1,60,latency,v=>{ latency=v; reset(); });
  slider("warps held at once",1,8,slots,v=>{ slots=v; reset(); });
  function reset(){ run=simulate(); clock.max=run.end; go(t); }

  const fit=(cv,h)=>{ const w=cv.clientWidth, k=devicePixelRatio||1; cv.width=w*k; cv.height=h*k; cv.style.height=h+"px"; const g=cv.getContext("2d"); g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,w,h); g.font="11px system-ui,Segoe UI,sans-serif"; return {g,w,h}; };
  const scrub=e=>{ const left=52, cw=(c4.clientWidth-left-4)/run.end; stop(); go(Math.round((e.offsetX-left)/cw)); };
  c4.style.touchAction="none"; c4.style.cursor="crosshair";
  c4.onpointerdown=e=>{ if(e.button!==0) return; e.preventDefault(); c4.setPointerCapture(e.pointerId); scrub(e); };
  c4.onpointermove=e=>{ if(c4.hasPointerCapture(e.pointerId)) scrub(e); };

  const col=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
  const line=(on,done,html)=>`<div class="jline${on?" on":done?" done":""}">${html}</div>`;
  function paint(){
    if(!body.clientWidth) return;
    const ac=css("--accent"), fg=css("--fg"), mu=css("--muted"), rule=css("--rule"), W=run.W;
    play.textContent=timer?"❚❚ pause":"▶ play"; clock.value=t;
    const made=Math.max(0,Math.min(quads.length,(t-RASTER+1)*PER));
    const res=W.map((w,j)=>({w,j})).filter(o=>o.w.enter!==null&&o.w.enter<=t&&o.w.done>=t);
    const issued=res.find(o=>o.w.issue.includes(t));
    const written=W.filter(w=>w.out<=t).length;

    /* what is happening, in words */
    let msg;
    if(t<3) msg="The game calls glDrawArrays for this one sprite. The driver writes a command for the card into a queue.";
    else if(t<5) msg="The chip’s front end reads the command from the queue.";
    else if(t<9) msg="The vertex shader runs, once for each of the four corners. The four run side by side in one warp.";
    else if(t<RASTER) msg="The four results are joined into two triangles.";
    else if(t>=run.end) msg=`Done. ${warps.length} warps ran the fragment shader for ${quads.length*4} threads, and ${drawn} pixels were written.`;
    else {
      msg = made<quads.length ? `The rasterizer finds the covered pixels, in blocks of 2 × 2: ${made} of ${quads.length} blocks so far. ` : "";
      if(issued){ const n=issued.w.issue.indexOf(t); msg+=`The processor issues one instruction, for all 32 threads of warp ${issued.j+1}: ${STEPS[n]}.`; }
      else if(res.length) msg+="Nothing can be issued: every warp held is waiting for its texture.";
      else if(written<W.length) msg+=t<run.first?"No warp of eight blocks is full yet.":"The finished warps are being written into the picture.";
    }
    now.innerHTML=`<b>cycle ${t} of ${run.end}</b> ${msg}`;
    [[p1,t<5],[p2,t>=5&&t<RASTER],[p3,t>=RASTER&&made<quads.length||t===RASTER],[p4,res.length>0],[p5,t<run.end&&W.some(w=>t>=w.out&&t<w.out+2)]].forEach(([p,on])=>p.classList.toggle("on",on));

    d1.innerHTML=line(t<3,t>=3,"<code>glDrawArrays(…, 4)</code>")+line(t>=1&&t<3,t>=3,"command written to the queue")+line(t>=3&&t<5,t>=5,"front end reads it");
    d2.innerHTML=["v0 bottom left","v1 top left","v2 bottom right","v3 top right"].map(n=>line(t>=5&&t<9, t>=9, n)).join("")+line(t>=9&&t<RASTER,t>=RASTER,"→ two triangles");

    /* rasterizer: blocks appear as they are made */
    let cell=(c3.clientWidth-4)/COLS; let a=fit(c3, cell*ROWS+4), g=a.g;
    const at=(x,y)=>[2+x*cell, 2+y*cell];
    for(let i=0;i<made;i++){ const q=quads[i], j=i>>3, w=W[j];
      for(const p of q.px){ const [X,Y]=at(p.x,p.y); if(p.inside){ g.fillStyle=(w.enter!==null&&t>=w.enter&&t<=w.done)?ac:rule; g.fillRect(X,Y,cell-1,cell-1); } else { g.strokeStyle=ac; g.beginPath(); g.moveTo(X+2,Y+2); g.lineTo(X+cell-3,Y+cell-3); g.moveTo(X+cell-3,Y+2); g.lineTo(X+2,Y+cell-3); g.stroke(); } }
      const [X,Y]=at(q.x,q.y); g.strokeStyle=fg; g.strokeRect(X,Y,2*cell-1,2*cell-1); }
    if(t>=9){ const x0=2+OX*cell, y0=2+OY*cell, x1=x0+SW*cell, y1=y0+SH*cell; g.strokeStyle=mu; g.strokeRect(x0,y0,SW*cell,SH*cell); g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke(); }
    t3.textContent=`Crosses are helpers. Purple blocks are on the processor now; grey ones are waiting for it or done.`;

    /* the processor: one row per warp it holds, one square per thread */
    let rows="";
    for(let s=0;s<slots;s++){
      const o=res.find(o=>o.w.slot===s);
      if(!o){ rows+=`<div class="jslot empty"><span>free</span><div class="jlanes">${"<i></i>".repeat(32)}</div><em></em></div>`; continue; }
      const {w,j}=o, n=w.issue.filter(c=>c<=t).length, waiting=n===2&&t<w.issue[1]+1+latency&&t>w.issue[1];
      const lanes=Array.from({length:32},(_,k)=>{ const q=warps[j][k>>2]; if(!q) return "<i></i>"; const p=q.px[k&3]; return !p.inside?'<i class="help"></i>':n<3?'<i class="run"></i>':p.c[3]===0?'<i class="gone"></i>':`<i style="background:${col(p.c)}"></i>`; }).join("");
      const state=w.issue.includes(t)?STEPS[n-1]:waiting?`waiting for texture, ${w.issue[1]+1+latency-t} to go`:"ready";
      rows+=`<div class="jslot${w.issue.includes(t)?" on":waiting?" wait":""}"><span>warp ${j+1}</span><div class="jlanes">${lanes}</div><em>${state}</em></div>`;
    }
    d4.innerHTML=rows;

    /* timeline */
    const left=52, rh=12; let b=fit(c4, slots*rh+8); g=b.g;
    const cw=(b.w-left-4)/run.end;
    for(let s=0;s<slots;s++){ g.fillStyle=mu; g.fillText("place "+(s+1), 2, 4+s*rh+9); }
    W.forEach(w=>{ if(w.enter===null) return; const Y=4+w.slot*rh;
      for(let c=w.enter;c<=Math.min(t,w.done);c++){ if(w.issue.includes(c)){ g.fillStyle=ac; g.fillRect(left+c*cw,Y+1,Math.max(cw-0.5,1),rh-3); } else { g.fillStyle=mu; g.fillRect(left+c*cw,Y+rh/2-1,cw+0.3,1); } } });
    g.strokeStyle=fg; g.beginPath(); g.moveTo(left+t*cw,0); g.lineTo(left+t*cw,b.h); g.stroke();

    /* the picture fills as the render output writes */
    cell=(c5.clientWidth-4)/COLS; const e=fit(c5, cell*ROWS+4); g=e.g; g.strokeStyle=rule; g.strokeRect(1,1,e.w-2,e.h-2);
    let n=0; W.forEach((w,j)=>{ if(w.out>t) return; for(const q of warps[j]) for(const p of q.px) if(p.inside&&p.c[3]>0){ n++; g.fillStyle=`rgba(${p.c[0]},${p.c[1]},${p.c[2]},${p.c[3]})`; g.fillRect(2+p.x*cell,2+p.y*cell,cell+0.4,cell+0.4); } });
    t5.innerHTML=`<b>${n}</b> of ${drawn} pixels written, warp by warp in the order they were made.`;

    say.innerHTML=`The sprite is ${SW} × ${SH} pixels: ${quads.length} blocks, ${warps.length} warps of up to 8 blocks, ${helpers} helper threads, ${dropped} pixels discarded. Over the whole run the processor issues ${run.busy} fragment instructions and has <b>${run.idle}</b> cycles in which every warp it holds is waiting. Try fewer warps or a slower texture. A thread shows its colour once the texture has answered. Every timing here is made up; one processor and one instruction per cycle stand in for a chip that has many of both.`;
  }
  reset();
  painters.push(paint); let lastW=0;
  new ResizeObserver(()=>{ if(body.clientWidth!==lastW){ lastW=body.clientWidth; paint(); } }).observe(body);
}
const MAP={journey,quads,lanes,sched};
document.querySelectorAll("[data-viz]").forEach(async h=>{ const n=h.dataset.viz; if(!MAP[n]) return; await MAP[n](h); if(n!=="sched") artCredit(h,"Hero art"); });   /* sched shows no art */
})();
