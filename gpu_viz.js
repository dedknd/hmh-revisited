/* Diagrams of the GPU page. Every picture is computed here from the art pixels or from the
   formulas in the shaders; they are the LLM's illustrations, not the game's output.
   Art: art_hero.js and art_wall.js. Without those files stand-in shapes are drawn instead. */
(function(){
"use strict";
const el = (tag, cls, html) => { const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e; };
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const painters = [];
const repaint = () => painters.forEach(p=>p());
new MutationObserver(repaint).observe(document.documentElement, {attributes:true});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", repaint);

/* ---- art ---- */
function canvas(w, h){ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; }
function standIn(part){
  const c=canvas(144,217), g=c.getContext("2d"), dot=(x,y,r,col)=>{ g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); };
  if(part==="cape"){ g.fillStyle="#3f6f66"; g.beginPath(); g.moveTo(72,108); g.lineTo(108,176); g.lineTo(36,176); g.closePath(); g.fill(); }
  if(part==="torso"){ g.fillStyle="#8a8f98"; g.fillRect(52,140,40,52); }
  if(part==="head"){ dot(72,78,38,"#7a4b2a"); dot(72,88,30,"#e8b891"); dot(61,86,4,"#222"); dot(83,86,4,"#222"); }
  if(part==="headLater"){ const d=canvas(256,256), h=d.getContext("2d"); h.drawImage(standIn("head"), 36,30,72,96, 40,20,176,216); return d; }
  return c;
}
const load = part => new Promise(done=>{
  const src = window.HERO_ART && HERO_ART[part];
  if(!src) return done(standIn(part));
  const im=new Image(); im.onload=()=>{ const c=canvas(im.width, im.height); c.getContext("2d").drawImage(im,0,0); done(c); };
  im.onerror=()=>done(standIn(part)); im.src=src;
});
const pixels = c => c.getContext("2d").getImageData(0,0,c.width,c.height);
/* the opaque part of a layer, so the hero is not mostly empty space */
function bounds(datas){
  let x0=1e9,y0=1e9,x1=0,y1=0;
  datas.forEach(d=>{ for(let y=0;y<d.height;y++) for(let x=0;x<d.width;x++) if(d.data[(y*d.width+x)*4+3]>8){ x0=Math.min(x0,x); x1=Math.max(x1,x+1); y0=Math.min(y0,y); y1=Math.max(y1,y+1); } });
  return {x:x0, y:y0, w:x1-x0, h:y1-y0};
}
/* texel as [r,g,b,a], 0..1, outside the image transparent */
function texel(d, x, y){
  x=Math.floor(x); y=Math.floor(y);
  if(x<0||y<0||x>=d.width||y>=d.height) return [0,0,0,0];
  const i=(y*d.width+x)*4; return [d.data[i]/255, d.data[i+1]/255, d.data[i+2]/255, d.data[i+3]/255];
}
const rgb = (c,a) => `rgba(${Math.round(c[0]*255)},${Math.round(c[1]*255)},${Math.round(c[2]*255)},${a===undefined?1:a})`;

/* shared shell: title, controls, a canvas, a line of text */
function shell(host, title, height){
  host.classList.add("viz");
  const bar=el("div","vmodes"), cv=el("canvas","gcanvas"), say=el("div","vsay");
  host.append(el("div","vtitle",title), bar, cv, say);
  const s={bar, cv, say, w:0, h:height, draw:()=>{}};
  s.paint=()=>{
    const w=cv.clientWidth; if(!w) return;
    const k=devicePixelRatio||1; cv.width=w*k; cv.height=height*k; cv.style.height=height+"px";
    const g=cv.getContext("2d"); g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,w,height); g.imageSmoothingEnabled=false;
    g.font="12px system-ui,Segoe UI,sans-serif"; s.w=w; s.draw(g,w,height);
  };
  painters.push(s.paint);
  new ResizeObserver(()=>{ if(cv.clientWidth!==s.w) s.paint(); }).observe(cv);
  s.button=(label, on)=>{ const b=el("button","",label); b.onclick=()=>on(b); bar.append(b); return b; };
  s.slider=(label, min, max, step, value, on)=>{ const l=el("label","",label+" "), i=el("input"); Object.assign(i,{type:"range",min,max,step,value}); i.oninput=()=>on(+i.value); i.addEventListener("dragstart",e=>e.preventDefault()); l.append(i); bar.append(l); return i; };
  return s;
}

/* ---- sprite: corners, pixels, fragment shader ---- */
async function vizSprite(host){
  const d=pixels(await load("head")), b=bounds([d]);
  host.classList.add("viz");
  host.dataset.day="372";   /* lets the names in the shader lines open the same boxes as in the code above */
  const bar=el("div","vmodes"), body=el("div","spr");
  host.append(el("div","vtitle","Day 372: one pixel, from four corners to the screen"), bar, body);
  const col=(title)=>{ const c=el("div"); c.append(el("div","sprh",title)); body.append(c); return c; };
  const c1=col("Where the pixel reads the picture"), c2=col("What appears on screen"), c3=col("What the shader does there");
  const cv1=el("canvas","gcanvas"), cv2=el("canvas","gcanvas"), t1=el("div","sprt"), t2=el("div","sprt"), trace=el("div","slist"), t3=el("div","sprt");
  c1.append(cv1,t1); c2.append(cv2,t2); c3.append(trace,t3);
  const COLS=26, ROWS=Math.round(COLS*b.h/b.w);
  let pick={x:9,y:Math.floor(ROWS*0.6)}, drop=true, grid={x:0,y:0,cell:1}, quad={x:0,y:0,w:1,h:1};
  /* the sketch cuts the quad to the head; these are its corners in texture coordinates, v upwards */
  const U0=b.x/d.width, U1=(b.x+b.w)/d.width, V0=1-(b.y+b.h)/d.height, V1=1-b.y/d.height;
  /* strip order: 0 bottom left, 1 top left, 2 bottom right, 3 top right (x right, y down) */
  const CORNERS=[{x:0,y:1,u:U0,v:V0},{x:0,y:0,u:U0,v:V1},{x:1,y:1,u:U1,v:V0},{x:1,y:0,u:U1,v:V1}];
  const tb=el("button","","discard on"); tb.setAttribute("aria-pressed","true"); bar.append(tb);
  tb.onclick=()=>{ drop=!drop; tb.textContent="discard "+(drop?"on":"off"); tb.setAttribute("aria-pressed",drop); paint(); };
  const sample=(px,py)=>{ const u=(px+0.5)/COLS, v=(py+0.5)/ROWS; return {u,v,c:texel(d, b.x+u*b.w, b.y+v*b.h)}; };
  /* both pictures use one frame: same size and top, so their edges line up with each other and with the shader list */
  const TOP=16, frame=w=>({x:2, y:TOP, w:w-4, h:(w-4)*ROWS/COLS});
  const fit=(cv)=>{ const w=cv.clientWidth, h=Math.round(frame(w).h)+TOP+20, k=devicePixelRatio||1; cv.width=w*k; cv.height=h*k; cv.style.height=h+"px";
    const g=cv.getContext("2d"); g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,w,h); g.imageSmoothingEnabled=false; g.font="12px system-ui,Segoe UI,sans-serif"; return {g,w,h}; };
  const src=canvas(d.width,d.height); src.getContext("2d").putImageData(d,0,0);
  /* shares that are printed to two places must still add up to 1: give the leftover hundredths to the largest remainders */
  const shares=w=>{ const h=w.map(v=>Math.floor(v*100)); w.map((v,i)=>[v*100-h[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,100-h.reduce((s,v)=>s+v,0)).forEach(([,i])=>h[i]++); return h.map(v=>(v/100).toFixed(2)); };
  /* what the sampler returns for an sRGB texture: linear light, and the packed art is already multiplied by alpha */
  const lin=v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);
  const alpha=a=>a>0&&a<0.01?a.toFixed(3):a.toFixed(2);
  /* the curve in the note above follows the chosen pixel: one point each for red, green and blue */
  const curve=document.querySelector("svg.srgb");
  function mark(c){
    if(!curve) return;
    const X=v=>46+v*250, Y=v=>234-v*220;
    ["r","g","b"].forEach((n,i)=>{
      const v=c[i], l=lin(v), q=s=>curve.querySelector(s+".ch-"+n);
      q("path").setAttribute("d",`M${X(v)},${Y(0)}V${Y(l)}H${X(0)}`);
      q("circle").setAttribute("cx",X(v)); q("circle").setAttribute("cy",Y(l));
      q("text").textContent=`${["red","green","blue"][i]} ${v.toFixed(2)} → ${l.toFixed(2)}`;
    });
    curve.querySelector("rect").setAttribute("fill", c[3]?rgb(c):"none");
    curve.querySelector("text.note").textContent=c[3]?"their colour":"empty pixel";
  }
  const num=v=>v.toFixed(2), sw=(c,a)=>`<i class="sw" style="background:${rgb(c,a)}"></i>`;
  function paint(){
    if(!cv1.clientWidth) return;
    const fg=css("--fg"), mu=css("--muted"), ac=css("--accent");
    const p=sample(pick.x,pick.y);
    /* which triangle, and the weight of each of its corners at this point */
    const first=p.v>p.u, tri=first?[0,1,2]:[2,1,3];
    const wt=first?[p.v-p.u, 1-p.v, p.u]:[p.v, 1-p.u, p.u-p.v];
    const U=tri.reduce((s,i,k)=>s+wt[k]*CORNERS[i].u,0), V=tri.reduce((s,i,k)=>s+wt[k]*CORNERS[i].v,0);
    /* 1: the quad in the texture */
    let {g,w,h}=fit(cv1);
    const {x:qx,y:qy,w:qw,h:qh}=frame(w), at=c=>[qx+c.x*qw, qy+c.y*qh];
    g.drawImage(src, b.x,b.y,b.w,b.h, qx,qy,qw,qh);
    g.strokeStyle=mu; g.strokeRect(qx,qy,qw,qh); g.beginPath(); g.moveTo(qx,qy); g.lineTo(qx+qw,qy+qh); g.stroke();
    quad={x:qx,y:qy,w:qw,h:qh};
    const P=[qx+p.u*qw, qy+p.v*qh];
    tri.forEach((i,k)=>{ const [X,Y]=at(CORNERS[i]); g.strokeStyle=ac; g.lineWidth=1+3*wt[k]; g.beginPath(); g.moveTo(P[0],P[1]); g.lineTo(X,Y); g.stroke(); });
    g.lineWidth=1;
    CORNERS.forEach((c,i)=>{ const [X,Y]=at(c), on=tri.includes(i); g.fillStyle=on?ac:mu; g.beginPath(); g.arc(X,Y,4,0,7); g.fill();
      g.textAlign=c.x?"right":"left"; g.fillText(`v${i} (${num(c.u)}, ${num(c.v)})`, X, c.y?Y+15:Y-6); });
    g.textAlign="left"; g.fillStyle=fg; g.beginPath(); g.arc(P[0],P[1],4,0,7); g.fill();
    /* the names are those of the day 372 fragment shader above: the line where each is declared */
    const glslKey=(n,re)=>typeof DEFS==="undefined"?null:Object.keys(DEFS).find(k=>k.startsWith("~glsl~handmade_opengl.cpp~372~")&&k.endsWith("~"+n)&&(!re||re.test(DEFS[k].versions[0].text)));
    const hot=code=>code.replace(/\b(TexSample|FragUV|FragColor|ResultColor|texture)\b/g,w=>{ const k=w==="texture"?(typeof DEFS!=="undefined"&&DEFS["GLSL.texture"]?"GLSL.texture":null):glslKey(w,w==="ResultColor"?/\bout\b/:w.startsWith("Frag")?/\bin\b/:null); return k?`<span class="sym" data-n="${k}">${w}</span>`:w; });
    t1.innerHTML="The sprite is a rectangle, and each of its corners, v0 to v3, is pinned to a point of the picture. The dot is the point for the chosen pixel, mixed from the three corners of its triangle:<br>"+tri.map((i,k)=>`<b>${shares(wt)[k]}</b> × v${i}`).join(" + ")+`<br>= (${num(U)}, ${num(V)}), which the shader calls ${hot("FragUV")}`;
    /* 2: the pixels */
    ({g,w,h}=fit(cv2));
    const {x:gx,y:gy,w:tw,h:th}=frame(w), cell=tw/COLS;
    grid={x:gx,y:gy,cell};
    let kept=0, gone=0;
    for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++){
      const c=sample(x,y).c, X=gx+x*cell, Y=gy+y*cell;
      if(c[3]>0){ kept++; g.fillStyle=rgb(c,c[3]); g.fillRect(X,Y,cell+.5,cell+.5); }
      else { gone++; if(!drop){ g.strokeStyle=mu; g.beginPath(); g.moveTo(X,Y+cell); g.lineTo(X+cell,Y); g.stroke(); } }
    }
    g.strokeStyle=fg; g.strokeRect(gx,gy,tw,th); g.beginPath(); g.moveTo(gx,gy); g.lineTo(gx+tw,gy+th); g.stroke();
    g.strokeStyle=ac; g.lineWidth=2; g.strokeRect(gx+pick.x*cell, gy+pick.y*cell, cell, cell); g.lineWidth=1;
    t2.innerHTML=`Each square is one pixel. The card draws the rectangle as two triangles, split along the diagonal line; the chosen pixel is in the ${first?"lower left":"upper right"} one.<br>The shader runs for all ${COLS*ROWS} pixels: <b>${kept}</b> get a colour, <b>${gone}</b> ${drop?"are empty and are discarded":"are empty (hatched)"}.`;
    /* 3: the shader, line by line */
    const c=p.c, pass=c[3]>0, tex=[0,1,2].map(i=>num(lin(c[i])*c[3])).concat(alpha(c[3])).join(", ");
    const sh=shares(wt);
    mark(c);
    trace.style.marginTop=TOP+"px"; trace.style.minHeight=th+"px";
    const line=(code,out,off)=>`<div class="sline${off?" off":""}"><code>${hot(code)}</code><span>${out}</span></div>`;
    trace.innerHTML=
      line("TexSample = texture(…, FragUV)", `${sw(c,c[3])} (${tex})<br>red, green, blue, opacity<span class="snote">${c[3]===0?"An empty pixel.":`The picture file stores (${num(c[0])}, ${num(c[1])}, ${num(c[2])}). The card reads each off the curve above:<br>${["red","green","blue"].map((n,i)=>`<span class="ch-${n[0]}">${n} ${num(c[i])} → ${num(lin(c[i]))}</span>`).join("<br>")}${c[3]<1?` Each is then multiplied by the opacity, ${alpha(c[3])}.`:""}`}</span>`)+
      line("if(TexSample.a &gt; 0)", pass?`${alpha(c[3])} &gt; 0: yes`:`${alpha(c[3])} &gt; 0: no`)+
      line("ResultColor = FragColor*TexSample", pass?`${sw(c,c[3])} ${hot("FragColor")} is (1, 1, 1, 1): unchanged`:"not reached", !pass)+
      line("else discard", pass?"not reached":drop?"the pixel writes nothing":"switched off: the pixel would still record its depth", pass);
    t3.innerHTML=`${pass?"Colour and depth are written; the sRGB target encodes the colour back.":drop?"Neither colour nor depth is written.":"Without discard or an alpha test it could hide what is behind it. The code also enables alpha-to-coverage, which prevents that only in a multisampled target."}`;
  }
  /* press and drag the box; the pointer stays captured, so it can leave the grid and the box stops at the edge */
  const clamp=(v,n)=>Math.max(0,Math.min(n-1,v));
  const choose=(cx,cy)=>{ const x=clamp(Math.floor(cx),COLS), y=clamp(Math.floor(cy),ROWS); if(x!==pick.x||y!==pick.y){ pick={x,y}; paint(); } };
  /* the box in the pixel grid and the point in the texture are the same pixel, so either one can be dragged */
  const draggable=(cv,toCell)=>{
    const move=e=>choose(...toCell(e.offsetX,e.offsetY));
    cv.style.touchAction="none"; cv.style.cursor="crosshair";
    cv.onpointerdown=e=>{ if(e.button!==0) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); move(e); };
    cv.onpointermove=e=>{ if(cv.hasPointerCapture(e.pointerId)) move(e); };
  };
  draggable(cv2, (x,y)=>[(x-grid.x)/grid.cell, (y-grid.y)/grid.cell]);
  draggable(cv1, (x,y)=>[(x-quad.x)/quad.w*COLS, (y-quad.y)/quad.h*ROWS]);
  host.append(el("div","vsay",`The sketch cuts the quad to the head, so its corner values differ from the game’s. There they are one texel in from the edges of the ${d.width} × ${d.height} bitmap: ${(1/d.width).toFixed(3)} and ${(1-1/d.width).toFixed(3)} across, ${(1/d.height).toFixed(3)} and ${(1-1/d.height).toFixed(3)} up. The sketch takes the nearest texel; the game’s card filters between texels. The three shares are this simple because an upright sprite faces the camera, so its corners are equally far along the view. The shader values are for a card with sRGB textures and targets.`));
  painters.push(paint); let last=0;
  new ResizeObserver(()=>{ if(body.clientWidth!==last){ last=body.clientWidth; paint(); } }).observe(body);
  paint();
}

/* ---- shared by the diagrams below ---- */
/* stored value <-> amount of light, the sRGB curve explained on the page */
const toLight=v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);
const toStored=l=>l<=0.0031308?12.92*l:1.055*Math.pow(l,1/2.4)-0.055;
/* whole percents that add up to 100 */
const percents=w=>{ const h=w.map(v=>Math.floor(v*100)); w.map((v,i)=>[v*100-h[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,Math.max(0,Math.round(w.reduce((s,v)=>s+v,0)*100)-h.reduce((s,v)=>s+v,0))).forEach(([,i])=>h[i]++); return h; };
const swatch=c=>`<i class="sw" style="background:${rgb(c)}"></i>`;
function frameViz(host, title, cols){
  host.classList.add("viz");
  const bar=el("div","vmodes"), body=el("div","dg "+cols), say=el("div","vsay");
  host.append(el("div","vtitle",title), bar, body, say);
  const v={bar, body, say, draw:()=>{}};
  v.col=title=>{ const c=el("div"); c.append(el("div","sprh",title)); body.append(c); return c; };
  v.canvas=col=>{ const cv=el("canvas","gcanvas"); col.append(cv); return cv; };
  v.text=col=>{ const t=el("div","sprt"); col.append(t); return t; };
  v.button=(label,on)=>{ const b=el("button","",label); b.onclick=()=>on(b); bar.append(b); return b; };
  v.slider=(label,min,max,step,value,on)=>{ const l=el("label","",label+" "), i=el("input"); Object.assign(i,{type:"range",min,max,step,value}); i.oninput=()=>on(+i.value); i.addEventListener("dragstart",e=>e.preventDefault()); l.append(i); bar.append(l); return i; };
  let last=0;
  v.paint=()=>{ if(body.clientWidth) v.draw(); };
  painters.push(v.paint);
  new ResizeObserver(()=>{ if(body.clientWidth!==last){ last=body.clientWidth; v.paint(); } }).observe(body);
  return v;
}
/* size a canvas to its column; height follows from the width */
function fitc(cv, heightFor){
  const w=cv.clientWidth, h=Math.round(heightFor(w)), k=devicePixelRatio||1;
  cv.width=w*k; cv.height=h*k; cv.style.height=h+"px";
  const g=cv.getContext("2d"); g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,w,h); g.imageSmoothingEnabled=false; g.font="12px system-ui,Segoe UI,sans-serif";
  return {g,w,h};
}
/* click or drag on a canvas */
function picker(cv, on){
  const move=e=>on(e.offsetX, e.offsetY);
  cv.style.touchAction="none"; cv.style.cursor="crosshair";
  cv.onpointerdown=e=>{ if(e.button!==0) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); move(e); };
  cv.onpointermove=e=>{ if(cv.hasPointerCapture(e.pointerId)) move(e); };
}
const clampi=(v,n)=>Math.max(0,Math.min(n-1,Math.floor(v)));

/* ---- z bias: side view and the numbers the depth test compares ---- */
/* ---- z bias in 3D: the game camera and a viewer camera ---- */
async function vizZbias(host){
  const parts=await Promise.all(["torso","cape","head"].map(load)).then(a=>a.map(pixels)), b=bounds(parts);
  const hero=canvas(b.w,b.h), hg=hero.getContext("2d");
  parts.forEach(d=>{ const c=canvas(d.width,d.height); c.getContext("2d").putImageData(d,0,0); hg.drawImage(c,-b.x,-b.y); });
  const HD=hg.getImageData(0,0,b.w,b.h);
  const wallImg=await new Promise(done=>{
    const draw=(im)=>{ const c=canvas(640,410), g=c.getContext("2d"); g.drawImage(im,0,0,640,410); done(g.getImageData(0,0,640,410)); };
    const stand=()=>{ const c=canvas(640,410), g=c.getContext("2d"); g.fillStyle="#d8d2c8"; g.fillRect(0,0,640,410); g.strokeStyle="#6a4a2a"; g.lineWidth=16; for(let x=0;x<=640;x+=160){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,410); g.stroke(); } g.strokeRect(0,0,640,410); done(g.getImageData(0,0,640,410)); };
    if(!window.WALL_ART) return stand();
    const im=new Image(); im.onload=()=>draw(im); im.onerror=stand; im.src=window.WALL_ART;
  });
  const s=frameViz(host, "Days 369–375: a standing sprite and the depth test, in 3D", "two");
  const c1=s.col("You, looking at the scene"), c2=s.col("The game camera’s picture"), cv1=s.canvas(c1), cv2=s.canvas(c2);
  /* the sketch's numbers: the camera looks 50° down; the card stands on the ground and leans toward it */
  const TH=50*Math.PI/180, S=Math.sin(TH), C=Math.cos(TH), H=1, WX=0.5, WHALF=1.2, WH=2*WHALF*410/640;
  const HW=H*b.w/b.h/2, D=[C,0,-S], UP=[S,0,C];
  const GT=[0.3,0,0.5], G=[GT[0]-3.4*D[0],0,GT[2]-3.4*D[2]], GFOV=34*Math.PI/180;
  let bias=0, x0=0.1, az=3.95, el=0.38;
  let raf=0; const later=()=>{ if(!raf) raf=requestAnimationFrame(()=>{ raf=0; s.paint(); }); }; s.say.style.minHeight="4.6em";
  const set=v=>{ bias=v; sl.value=v; later(); };
  [["no bias",0],["day 375: half the height",0.5],["day 369: the full height",1]].forEach(([l,v])=>{ const bt=s.button(l,()=>set(v)); bt.dataset.v=v; });
  const sl=s.slider("bias",0,1,0.05,bias,v=>set(v));
  const sx=s.slider("hero moves",-0.6,0.45,0.01,x0,v=>{ x0=v; later(); });
  sl.style.touchAction=sx.style.touchAction="none";
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{ const l=Math.hypot(...a); return a.map(v=>v/l); };
  const camera=(pos,fwd,fov,w,h)=>{
    const f=norm(fwd), r=norm(cross(f,[0,0,1])), u=cross(r,f), k=Math.tan(fov/2)/(h/2);
    return {pos, f, r, u, k, w, h, ray:(px,py)=>norm([f[0]+r[0]*(px-w/2)*k-u[0]*(py-h/2)*k, f[1]+r[1]*(px-w/2)*k-u[1]*(py-h/2)*k, f[2]+r[2]*(px-w/2)*k-u[2]*(py-h/2)*k])};
  };
  /* the three surfaces: nearest hit of a ray, with colour; depth for the card is the biased one */
  const wallAt=(Q)=>{ const u=(WHALF-Q[1])/(2*WHALF), v=1-Q[2]/WH; return texel(wallImg, u*640, v*410); };
  const heroAt=(P,v)=>{ const s=P[1], u=(HW-s)/(2*HW); if(u<0||u>=1) return null; const t=texel(HD,u*b.w,(1-v/H)*b.h); return t[3]>0.5?t:null; };
  const hitWall=(o,d)=>{ if(Math.abs(d[0])<1e-9) return null; const t=(WX-o[0])/d[0]; if(t<=0) return null; const Q=[o[0]+t*d[0],o[1]+t*d[1],o[2]+t*d[2]]; return (Math.abs(Q[1])<=WHALF&&Q[2]>=0&&Q[2]<=WH)?{t,Q}:null; };
  const hitGround=(o,d)=>{ if(d[2]>=-1e-9) return null; const t=-o[2]/d[2]; const Q=[o[0]+t*d[0],o[1]+t*d[1],0]; return (Q[0]>=-1.3&&Q[0]<=1.0&&Math.abs(Q[1])<=1.4)?{t,Q}:null; };
  const hitCard=(o,d)=>{ const den=dot(d,D); if(Math.abs(den)<1e-9) return null; const t=dot(sub([x0,0,0],o),D)/den; if(t<=0) return null; const P=[o[0]+t*d[0],o[1]+t*d[1],o[2]+t*d[2]], v=dot(sub(P,[x0,0,0]),UP); if(v<0||v>H) return null; const c=heroAt(P,v); return c?{t,P,v,c}:null; };
  /* does the game camera's depth test keep this card point? depth is measured along the view direction */
  const cardWins=(P,v)=>{ const own=dot(sub(P,G),D)-bias*v*S, dir=norm(sub(P,G)), w=hitWall(G,dir); if(!w) return true; return own<=dot(sub(w.Q,G),D); };
  const th2=Math.tan(GFOV/2), gcam=camera(G,D,GFOV,100,100), DD=1.1, P0=[0,1,2].map(k=>G[k]+DD*D[k]); let asp=1.24;
  let bg=[0,0,0], groundC=[0,0,0], hatch=[0,0,0];
  const rgbOf=col=>{ const c=canvas(1,1), g=c.getContext("2d"); g.fillStyle=col; g.fillRect(0,0,1,1); const d=g.getImageData(0,0,1,1).data; return [d[0],d[1],d[2]]; };
  const mixc=(a,c,t)=>a.map((v,i)=>v*(1-t)+c[i]*t);
  const tex=t=>[t[0]*255,t[1]*255,t[2]*255];
  let stats={shown:0,hidden:0};
  const renderTo=(g,w,h,cam,viewer,pic)=>{
    const RW=Math.round(w/2), RH=Math.round(h/2), off=canvas(RW,RH), og=off.getContext("2d"), im=og.createImageData(RW,RH), cm={...cam, k:cam.k*h/RH};
    const camS=camera(cam.pos,cam.f,cam.fov,RW,RH);
    let shown=0, hidden=0;
    for(let y=0;y<RH;y++) for(let x=0;x<RW;x++){
      const d=camS.ray(x+0.5,y+0.5), o=camS.pos, i=(y*RW+x)*4;
      let col=bg, best=1e9;
      const gr=hitGround(o,d); if(gr){ best=gr.t; const gx=Math.floor((gr.Q[0]+9)*4), gy=Math.floor((gr.Q[1]+9)*4); const line=(Math.abs(gr.Q[0]*4-Math.round(gr.Q[0]*4))<0.03)||(Math.abs(gr.Q[1]*4-Math.round(gr.Q[1]*4))<0.03); col=line?mixc(groundC,bg,0.45):groundC; }
      if(viewer){
        const wl=hitWall(o,d); if(wl&&wl.t<best){ best=wl.t; col=tex(wallAt(wl.Q)); }
        const cd=hitCard(o,d); if(cd){ const win=cardWins(cd.P,cd.v); if(win) shown++; else hidden++; if(cd.t<best){ best=cd.t; col=tex(cd.c); if(!win){ col=mixc(col,bg,0.7); if(((x+y)>>1)%3===0) col=mixc(col,hatch,0.6); } } else if(!win){ col=mixc(col,tex(cd.c),0.4); if(((x+y)>>1)%3===0) col=mixc(col,hatch,0.6); } }
        if(pic){ const den=dot(d,D); if(den>1e-6){ const t=dot(sub(P0,o),D)/den; if(t>0&&t<best){ const Pp=[o[0]+t*d[0],o[1]+t*d[1],o[2]+t*d[2]], rel=sub(Pp,P0), sx=dot(rel,gcam.r)/(DD*th2*asp), sy=dot(rel,gcam.u)/(DD*th2); if(Math.abs(sx)<=1&&Math.abs(sy)<=1){ best=t; const ix=Math.min(pic.w-1,Math.floor((sx+1)/2*pic.w)), iy=Math.min(pic.h-1,Math.floor((1-sy)/2*pic.h)), j=(iy*pic.w+ix)*4; col=[pic.data[j],pic.data[j+1],pic.data[j+2]]; } } } }
      } else {
        const wl=hitWall(o,d), cd=hitCard(o,d); let bd=gr?dot(sub(gr.Q,o),D):1e9;
        if(wl){ const dd=dot(sub(wl.Q,o),D); if(dd<bd){ bd=dd; col=tex(wallAt(wl.Q)); } }
        if(cd){ const dd=dot(sub(cd.P,o),D)-bias*cd.v*S; if(dd<=bd){ col=tex(cd.c); } }
      }
      im.data[i]=col[0]; im.data[i+1]=col[1]; im.data[i+2]=col[2]; im.data[i+3]=255;
    }
    og.putImageData(im,0,0); g.imageSmoothingEnabled=true; g.drawImage(off,0,0,w,h);
    return {camS, hidden, shown, RW, RH, im};
  };
  /* camera.k belongs to the half-size picture the 3D view is computed at; scale to the canvas that is actually shown */
  const project=(cam,P,w,h)=>{ const v=sub(P,cam.pos), z=dot(v,cam.f); if(z<=0.05) return null; const sc=h/(cam.k*cam.h); return [w/2+dot(v,cam.r)/z*sc, h/2-dot(v,cam.u)/z*sc]; };
  s.draw=()=>{
    bg=rgbOf(css("--bg")||"#fff"); const mu=css("--muted"), ac=css("--accent"); groundC=mixc(bg,rgbOf(mu),0.18); hatch=rgbOf(ac);
    const b2=fitc(cv2,()=>330); asp=b2.w/b2.h;
    const r2=renderTo(b2.g,b2.w,b2.h,{pos:G, f:norm(D), fov:GFOV},false), pic={data:r2.im.data, w:r2.RW, h:r2.RH};
    const a=fitc(cv1,()=>330), w=a.w, h=a.h;
    const dist=6.4, T=[-0.25,0,1.45];
    const eye=[T[0]+dist*Math.cos(el)*Math.cos(az), T[1]+dist*Math.cos(el)*Math.sin(az), T[2]+dist*Math.sin(el)];
    const vc={pos:eye, f:norm(sub(T,eye)), fov:34*Math.PI/180};
    const r1=renderTo(a.g,w,h,vc,true,pic);
    const cs=r1.camS;
    /* the game camera drawn as an object, with its view lines to the head and the feet of the card */
    const g=a.g, pt=P=>project(cs,P,w,h), seg=(P,Q,dash)=>{ const p=pt(P), q=pt(Q); if(!p||!q) return; g.setLineDash(dash||[]); g.beginPath(); g.moveTo(p[0],p[1]); g.lineTo(q[0],q[1]); g.stroke(); g.setLineDash([]); };
    g.strokeStyle=ac; g.fillStyle=ac; g.lineWidth=1.5;
    const top=[x0+UP[0]*H,0,UP[2]*H], feet=[x0,0,0];
    /* the frustum: four lines from the camera through the corners of its picture, on to where they land on the scene */
    const at=(dd,sx,sy)=>[0,1,2].map(k=>G[k]+dd*(D[k]+gcam.r[k]*sx*th2*asp+gcam.u[k]*sy*th2));
    const land=(sx,sy)=>{ const dv=norm([0,1,2].map(k=>D[k]+gcam.r[k]*sx*th2*asp+gcam.u[k]*sy*th2)), tw=dv[0]>1e-9?(WX-G[0])/dv[0]:1e9, tg=dv[2]<-1e-9?-G[2]/dv[2]:1e9, t=Math.min(tw,tg); return [G[0]+t*dv[0],G[1]+t*dv[1],G[2]+t*dv[2]]; };
    const CR=[[-1,1],[1,1],[1,-1],[-1,-1]];
    g.globalAlpha=0.75; g.lineWidth=1;
    CR.forEach(([sx,sy])=>seg(at(DD,sx,sy),land(sx,sy)));
    g.globalAlpha=0.4; CR.forEach(([sx,sy])=>seg(land(sx,sy),at(60,sx,sy)));
    g.globalAlpha=0.75;
    g.lineWidth=1.5; CR.forEach(([sx,sy],i)=>{ const n=CR[(i+1)%4]; seg(at(DD,sx,sy),at(DD,n[0],n[1])); });
    g.lineWidth=2; g.globalAlpha=0.9;
    g.setLineDash([7,5]);
    CR.forEach(([sx,sy],i)=>{ const n=CR[(i+1)%4]; g.beginPath(); for(let q=0;q<=64;q++){ const t=q/64, p=pt(land(sx+(n[0]-sx)*t, sy+(n[1]-sy)*t)); if(!p) continue; q?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]); } g.stroke(); });
    g.setLineDash([]);
    g.globalAlpha=1; g.lineWidth=1.5;
    if(bias>0){ const raised=[top[0],0,top[2]+bias*H]; g.lineWidth=3; seg(feet,raised); g.lineWidth=1.5; const rp=pt(raised); if(rp){ g.beginPath(); g.arc(rp[0],rp[1],4,0,7); g.fill(); g.fillStyle=ac; g.fillText("depth is taken from here",rp[0]+8,rp[1]+4); } } seg(G,[GT[0],0,GT[2]]);
    const gp=pt(G); if(gp){ const cb=(a,b2,c)=>[0,1,2].map(k=>G[k]+a*D[k]+b2*gcam.r[k]+c*gcam.u[k]); const bx=[[-.25,-.15,-.12],[.1,-.15,-.12],[.1,.15,-.12],[-.25,.15,-.12],[-.25,-.15,.12],[.1,-.15,.12],[.1,.15,.12],[-.25,.15,.12]].map(q=>cb(q[0],q[1],q[2])); g.lineWidth=2; [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([i,j])=>seg(bx[i],bx[j])); const lens=[[.1,-.15,-.12],[.1,.15,-.12],[.1,.15,.12],[.1,-.15,.12]].map(q=>cb(q[0],q[1],q[2])).map(pt); if(lens.every(Boolean)){ g.beginPath(); lens.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fill(); } g.lineWidth=1.5; g.font="12px system-ui,Segoe UI,sans-serif"; g.textAlign="right"; g.fillText("game camera",gp[0]-34,gp[1]+4); g.textAlign="left"; }
    const tot=r1.hidden+r1.shown;
    s.say.innerHTML=(r1.hidden? `<b>${Math.round(100*r1.hidden/tot)}%</b> of the card is behind the wall as the depth test sees it (hatched on the left, missing on the right).`:"The whole card passes the depth test.")+" Drag the left picture to look from another side.";
    [...s.bar.querySelectorAll("button")].forEach(x=>{ const on=String(+x.dataset.v===bias); if(x.getAttribute("aria-pressed")!==on) x.setAttribute("aria-pressed",on); });
  };
  let drag=null;
  cv1.onpointerdown=e=>{ e.preventDefault(); cv1.setPointerCapture(e.pointerId); drag={x:e.clientX,y:e.clientY,az,el}; };
  cv1.onpointermove=e=>{ if(!drag) return; az=drag.az-(e.clientX-drag.x)*0.008; el=Math.max(0.05,Math.min(1.3,drag.el+(e.clientY-drag.y)*0.006)); s.paint(); };
  cv1.onpointerup=()=>{ drag=null; };
  s.paint();
}

/* ---- depth peeling ---- */
async function vizPeel(host){
  const ds=await Promise.all(["head","cape","torso"].map(load)).then(a=>a.map(pixels)), b=bounds(ds);
  const s=frameViz(host, "Day 383: taking the hero apart into depth layers", "five");
  const names=["Layer 1: nearest","Layer 2","Layer 3","Layer 4: last","Put together"];
  const cols=names.map(n=>s.col(n)), cvs=cols.map(c=>s.canvas(c)), out=el("div","dout"); s.body.after(out);
  ["The nearest picture at each pixel.","The next picture behind layer 1.","Empty: no pixel here has three pictures on top of each other.","Cleared to the background colour. Nothing here replaces it.","The four layers combined."].forEach((t,i)=>{ s.text(cols[i]).textContent=t; });
  let step=4, fade=true, pick=null, imgs, layers;
  const BACK=[0.20,0.34,0.27], W=b.w, H=b.h, PARTS=["head","cape","body"];
  /* what each of the four targets holds at one pixel; colour as stored, opacity apart */
  const at=(x,y)=>{
    const f=ds.map((d,i)=>{ const c=texel(d,b.x+x,b.y+y); if(i===0&&fade) c[3]*=0.55; return {c, name:PARTS[i]}; }).filter(q=>q.c[3]>0);
    const four=[f[0],f[1],f[2],undefined];
    four[3]=f[3]&&f[3].c[3]>0.9?f[3]:{c:[...BACK,1], name:"background"};
    return four;
  };
  /* front to back: each layer takes its opacity out of what is still uncovered */
  const mix=four=>{ let left=1, sum=[0,0,0]; const share=four.map(q=>{ if(!q) return 0; const w=left*q.c[3]; left-=w; sum=sum.map((v,k)=>v+w*toLight(q.c[k])); return w; }); return {share, colour:sum.map(toStored)}; };
  function build(){
    layers=[0,1,2,3].map(()=>new ImageData(W,H)); const fin=new ImageData(W,H);
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){
      const four=at(x,y), p=(y*W+x)*4;
      four.forEach((q,i)=>{ if(q) layers[i].data.set([...q.c.map(v=>v*255)],p); });
      fin.data.set([...mix(four).colour.map(v=>v*255),255],p);
    }
    imgs=layers.concat(fin).map(im=>{ const c=canvas(W,H); c.getContext("2d").putImageData(im,0,0); return c; });
  }
  build();
  /* start on a pixel where the head and a part behind it overlap as solidly as possible */
  { let most=0; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const f=at(x,y); if(f[0]&&f[1]&&f[0].name==="head"){ const v=f[0].c[3]*f[1].c[3]; if(v>most){ most=v; pick={x,y}; } } } }
  pick=pick||{x:W>>1,y:H>>1};
  s.button("‹ fewer layers", ()=>{ step=Math.max(0,step-1); s.paint(); });
  s.button("more layers ›", ()=>{ step=Math.min(4,step+1); s.paint(); });
  const fb=s.button("head half see-through: on", t=>{ fade=!fade; t.textContent="head half see-through: "+(fade?"on":"off"); t.setAttribute("aria-pressed",fade); build(); s.paint(); });
  fb.setAttribute("aria-pressed","true");
  cvs.forEach(cv=>picker(cv,(ox,oy)=>{ const k=(cv.clientWidth-4)/W; pick={x:clampi((ox-2)/k,W), y:clampi((oy-2)/k,H)}; s.paint(); }));
  s.draw=()=>{
    const ac=css("--accent"), rule=css("--rule");
    cvs.forEach((cv,i)=>{
      const {g,w,h}=fitc(cv, w=>(w-4)*H/W+4), k=(w-4)/W;
      g.strokeStyle=rule; g.strokeRect(1,1,w-2,h-2);
      if(i<=step){ g.drawImage(imgs[i],2,2,W*k,H*k); g.strokeStyle=ac; g.lineWidth=2; g.beginPath(); g.arc(2+(pick.x+0.5)*k, 2+(pick.y+0.5)*k, 6, 0, 7); g.stroke(); g.lineWidth=1; }
    });
    const four=at(pick.x,pick.y), m=mix(four), pc=percents(m.share);
    out.innerHTML=`<div class="sprh">The ringed pixel, layer by layer</div><table class="zt"><tr><th>layer</th><th>what is there</th><th>colour</th><th>opacity</th><th>share of the finished pixel</th></tr>`+
      four.map((q,i)=>`<tr><td>${i+1}</td><td>${q?q.name:"nothing"}</td><td>${q?swatch(q.c):""}</td><td>${q?Math.round(q.c[3]*100)+"%":""}</td><td class="${q?"win":""}">${q?pc[i]+"%":""}</td></tr>`).join("")+
      `<tr><td colspan="2"><b>finished</b></td><td>${swatch(m.colour)}</td><td></td><td>100%</td></tr></table>`;
    s.say.textContent=["Layer 1: the nearest picture at each pixel, which is the head, or the cape or body where the head does not cover them.",
      "Layer 2: everything at or in front of the depth in layer 1 is discarded. The cape or body behind it remains.",
      "Layer 3: everything at or in front of the depth in layer 2 is discarded. No pixel has a third picture, so the layer keeps its clear value: colour 0, alpha 0.",
      "Layer 4: cleared to the background colour with alpha 1. Only a pixel behind layer 3 with alpha above 0.9 replaces it. There is none here.",
      "Each layer covers its opacity’s share of what the layers in front of it leave uncovered. Layer 4 has alpha 1, so the shares add up to 100%."][step];
  };
  s.paint();
}

/* ---- multisampling: the shader runs once per pixel ---- */
async function vizMsaa(host){
  const d=pixels(await load("head")), b=bounds([d]);
  const s=frameViz(host, "Day 387: what the extra samples can smooth", "two");
  const c1=s.col("Where each pixel is tested"), c2=s.col("What reaches the screen"), cv1=s.canvas(c1), cv2=s.canvas(c2), t1=s.text(c1), t2=s.text(c2);
  let n=4, inTexture=false, pick={x:5,y:4};
  const COLS=14, ROWS=10, STEP=2.2, x0=b.x+b.w*0.04, y0=b.y+b.h*0.08, BACK=[0.16,0.42,0.35], FACE=[0.55,0.45,0.32];
  const POS={1:[[.5,.5]], 4:[[.375,.125],[.875,.375],[.125,.625],[.625,.875]]};
  /* one texture lookup at the pixel centre, filtered between the four nearest texels: light times opacity, and opacity */
  const lookup=(px,py)=>{ const fx=px-0.5, fy=py-0.5, ix=Math.floor(fx), iy=Math.floor(fy), ax=fx-ix, ay=fy-iy, out=[0,0,0,0];
    [[0,0,(1-ax)*(1-ay)],[1,0,ax*(1-ay)],[0,1,(1-ax)*ay],[1,1,ax*ay]].forEach(([dx,dy,w])=>{ const c=texel(d,ix+dx,iy+dy); for(let k=0;k<3;k++) out[k]+=w*toLight(c[k])*c[3]; out[3]+=w*c[3]; });
    return out; };
  const inside=(x,y)=>y>x*0.55+1.3;
  const pixel=(x,y)=>{
    const once = inTexture ? lookup(x0+(x+0.5)*STEP, y0+(y+0.5)*STEP) : [...FACE.map(toLight),1];
    const got=POS[n].map(p=>({p, on: inTexture ? once[3]>0 : inside(x+p[0], y+p[1])}));
    const hit=got.filter(q=>q.on).length, sum=once.map(v=>v*hit/n);
    const own=once[3]?once.slice(0,3).map(v=>toStored(v/once[3])):BACK;
    const final=[0,1,2].map(k=>toStored(sum[k]+(1-sum[3])*toLight(BACK[k])));
    return {once, got, hit, own, final, alpha:sum[3]};
  };
  const btns=[1,4].map(v=>s.button(v+(v===1?" sample per pixel":" samples per pixel"), ()=>{ n=v; s.paint(); }));
  const kinds=[["edge of a triangle",false],["edge drawn inside a texture",true]].map(([label,v])=>[s.button(label, ()=>{ inTexture=v; s.paint(); }), v]);
  const geom=cv=>(cv.clientWidth-4)/COLS;
  [cv1,cv2].forEach(cv=>picker(cv,(ox,oy)=>{ const cell=geom(cv); pick={x:clampi((ox-2)/cell,COLS), y:clampi((oy-2)/cell,ROWS)}; s.paint(); }));
  s.draw=()=>{
    btns.forEach((t,i)=>t.setAttribute("aria-pressed", [1,4][i]===n));
    kinds.forEach(([t,v])=>t.setAttribute("aria-pressed", v===inTexture));
    const fg=css("--fg"), ac=css("--accent");
    const a=fitc(cv1, ()=>geom(cv1)*ROWS+4), c=fitc(cv2, ()=>geom(cv2)*ROWS+4), cell=geom(cv1), cell2=geom(cv2);
    for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++){
      const p=pixel(x,y), X=2+x*cell, Y=2+y*cell;
      a.g.fillStyle=rgb(BACK); a.g.fillRect(X,Y,cell-1,cell-1);
      p.got.forEach(q=>{ a.g.fillStyle=q.on?rgb(p.own):"rgba(255,255,255,.5)"; a.g.beginPath(); a.g.arc(X+q.p[0]*cell, Y+q.p[1]*cell, q.on?cell*0.16:cell*0.07, 0, 7); a.g.fill(); });
      c.g.fillStyle=rgb(p.final); c.g.fillRect(2+x*cell2, 2+y*cell2, cell2, cell2);
    }
    if(!inTexture){ a.g.strokeStyle=fg; a.g.beginPath(); a.g.moveTo(2, 2+1.3*cell); a.g.lineTo(2+COLS*cell, 2+(COLS*0.55+1.3)*cell); a.g.stroke(); }
    a.g.strokeStyle=c.g.strokeStyle=ac; a.g.lineWidth=c.g.lineWidth=2;
    a.g.strokeRect(2+pick.x*cell, 2+pick.y*cell, cell-1, cell-1); c.g.strokeRect(2+pick.x*cell2, 2+pick.y*cell2, cell2, cell2);
    const p=pixel(pick.x,pick.y);
    t1.innerHTML=inTexture
      ? `The shader runs once for the marked pixel. It returns ${swatch(p.own)} at <b>${Math.round(p.once[3]*100)}%</b> opacity, and every one of its ${n===1?"single sample":n+" samples"} gets that same answer.`
      : `In the marked pixel <b>${p.hit} of ${n}</b> ${n===1?"sample is":"samples are"} inside the triangle (filled dots). The shader runs once; its colour ${swatch(FACE)} is stored in those samples.`;
    t2.innerHTML=`${swatch(p.final)} is <b>${Math.round(p.alpha*100)}%</b> ${inTexture?"the texture’s colour":"the triangle’s colour"} and <b>${100-Math.round(p.alpha*100)}%</b> background ${swatch(BACK)}, mixed as light.`;
    s.say.textContent = inTexture
      ? "Here the soft edge is in the texture’s own opacity, not at a triangle’s edge. One sample or four give the same picture; what softens it is the filtering between texture pixels."
      : n===1 ? "With one sample a pixel is wholly inside or wholly outside: the edge is a staircase."
      : "Each sample is tested against the triangle on its own, so a pixel on the edge gets a part of the colour. The game asks for as many samples as the card offers, up to 16; four are drawn here, in one common arrangement.";
  };
  s.paint();
}

/* ---- mipmaps, averaged as Downsample2x does it ---- */
async function vizMips(host){
  const src=pixels(await load("headLater")), W0=src.width;
  const s=frameViz(host, "Day 546: smaller copies of the hero’s head", "three");
  const strip=el("canvas","gcanvas"); s.body.before(strip);
  const c1=s.col("Drawn on screen"), c2=s.col("Four pixels of the full picture"), c3=s.col("Become one pixel of level 1");
  const cv1=s.canvas(c1), cv2=s.canvas(c2), t1=s.text(c1), t2=s.text(c2), t3=el("div"); c3.append(t3);
  let size=90, linear=true, levels, pick={x:-1,y:-1};
  const ZOOM=12;
  /* the art as the asset tool packs it: colour multiplied by opacity as light, then stored again (the game uses squares and square roots) */
  const packed=new Float32Array(W0*W0*4);
  for(let i=0;i<W0*W0;i++){ const a=src.data[i*4+3]/255; for(let k=0;k<3;k++) packed[i*4+k]=src.data[i*4+k]/255*Math.sqrt(a); packed[i*4+3]=a; }
  const four=(px,w,x,y,k)=>[[0,0],[1,0],[0,1],[1,1]].map(([dx,dy])=>px[((y+dy)*w+x+dx)*4+k]);
  const avg=(v,squared)=>squared?Math.sqrt(v.reduce((t,q)=>t+q*q,0)/4):v.reduce((t,q)=>t+q,0)/4;
  const shown=(c,a)=>c.map(v=>a?Math.min(1,v/Math.sqrt(a)):0);
  function build(){
    let w=W0, px=packed; levels=[];
    while(w>=8){
      const im=new ImageData(w,w);
      for(let i=0;i<w*w;i++){ const a=px[i*4+3], c=shown([px[i*4],px[i*4+1],px[i*4+2]],a); im.data.set([c[0]*255,c[1]*255,c[2]*255,a*255], i*4); }
      const cv=canvas(w,w); cv.getContext("2d").putImageData(im,0,0); levels.push(cv);
      const h=w/2, nx=new Float32Array(h*h*4);
      for(let y=0;y<h;y++) for(let x=0;x<h;x++) for(let k=0;k<4;k++) nx[(y*h+x)*4+k]=avg(four(px,w,2*x,2*y,k), linear&&k<3);
      px=nx; w=h;
    }
  }
  build();
  /* start on the solid block with the strongest contrast, and show the part of the picture around it */
  let at={x:0,y:0}, best=-1;
  for(let y=0;y<W0;y+=2) for(let x=0;x<W0;x+=2){ const a=four(packed,W0,x,y,3); if(Math.min(...a)<0.99) continue; const r=four(packed,W0,x,y,0); const d=Math.max(...r)-Math.min(...r); if(d>best){ best=d; at={x,y}; } }
  const even=v=>Math.max(0,Math.min(W0-ZOOM,v-ZOOM/2+(ZOOM/2)%2));
  const WIN={x:even(at.x), y:even(at.y)};
  pick={x:at.x-WIN.x, y:at.y-WIN.y};
  s.slider("size on screen", 8, 256, 1, size, v=>{ size=v; s.paint(); });
  const lb=s.button("averaged as light (the game)", t=>{ linear=!linear; t.textContent=linear?"averaged as light (the game)":"averaged as stored numbers (wrong)"; t.setAttribute("aria-pressed",linear); build(); s.paint(); });
  lb.setAttribute("aria-pressed","true");
  picker(cv2,(ox,oy)=>{ const cell=(cv2.clientWidth-4)/ZOOM; pick={x:2*clampi((ox-2)/cell/2,ZOOM/2), y:2*clampi((oy-2)/cell/2,ZOOM/2)}; s.paint(); });
  s.draw=()=>{
    const n=levels.length, lvl=Math.max(0,Math.min(n-1,Math.round(Math.log2(W0/size)))), mu=css("--muted"), ac=css("--accent"), rule=css("--rule");
    const k=Math.min(0.9,(strip.clientWidth-24-n*10)/(W0*2)), top=fitc(strip, ()=>W0*k+30);
    let x=14;
    levels.forEach((c,i)=>{ const d=Math.max(c.width*k,2); top.g.drawImage(c,x,8,d,d); top.g.strokeStyle=i===lvl?ac:rule; top.g.strokeRect(x,8,d,d);
      if(d>14){ top.g.fillStyle=i===lvl?ac:mu; top.g.fillText(d>60?`level ${i}: ${c.width} px`:String(c.width), x, 8+d+15); } x+=d+10; });
    const a=fitc(cv1, ()=>(cv2.clientWidth-4)+4);
    a.g.imageSmoothingEnabled=true; a.g.drawImage(levels[lvl], 2, 2, Math.min(size,a.w-4), Math.min(size,a.w-4));
    const z=fitc(cv2, w=>w), cell=(z.w-4)/ZOOM;
    z.g.drawImage(levels[0], WIN.x, WIN.y, ZOOM, ZOOM, 2, 2, cell*ZOOM, cell*ZOOM);
    z.g.strokeStyle=rule; z.g.strokeRect(1,1,z.w-2,z.w-2); z.g.strokeStyle=ac; z.g.lineWidth=2; z.g.strokeRect(2+pick.x*cell, 2+pick.y*cell, 2*cell, 2*cell);
    t1.innerHTML=`Asked for <b>${size} px</b>. The card takes level <b>${lvl}</b> (${levels[lvl].width} px), the one nearest that size, and blends between its texture pixels.`;
    t2.textContent="A part of level 0, enlarged. Click or drag the frame to choose a block of 2 × 2.";
    const px=WIN.x+pick.x, py=WIN.y+pick.y, al=four(packed,W0,px,py,3), a4=avg(al,false);
    const cols=[0,1,2].map(k=>four(packed,W0,px,py,k));
    const block=[0,1,2,3].map(i=>swatch(shown(cols.map(c=>c[i]),al[i]))).join(" ");
    const r=cols[0], light=avg(r,true), plain=avg(r,false), res=cols.map(c=>avg(c,linear));
    const f=v=>v.toFixed(2);
    t3.innerHTML=`<div class="sline">the four: ${block}<br>their average: ${swatch(shown(res,a4))}</div>`+
      `<div class="sline">Red, worked through. Stored:<br><b>${r.map(f).join(", ")}</b></div>`+
      `<div class="sline${linear?"":" off"}">As light: square each, average, take the square root: <b>${f(light)}</b></div>`+
      `<div class="sline${linear?" off":""}">Plain average of the stored numbers: <b>${f(plain)}</b></div>`;
    s.say.textContent="A sprite drawn small would skip most of its texture pixels and shimmer. So each smaller copy is made beforehand, four pixels to one. Squaring is the game’s quick stand-in for the sRGB curve.";
  };
  s.paint();
}

/* ---- octahedral map, the formula of the shader ---- */
function vizOcta(host){
  const s=frameViz(host, "Days 577–579: a direction becomes a place in a square", "three");
  const c1=s.col("A direction"), c2=s.col("Its place in the square"), c3=s.col("The arithmetic"), cv1=s.canvas(c1), cv2=s.canvas(c2), t1=s.text(c1), t2=s.text(c2), t3=el("div"); c3.append(t3);
  let az=40, el_=35;
  const i1=s.slider("turn around", -180, 180, 1, az, v=>{ az=v; s.paint(); });
  const i2=s.slider("tilt up or down", -90, 90, 1, el_, v=>{ el_=v; s.paint(); });
  const sign=v=>v<0?-1:1;
  const radius=cv=>cv.clientWidth/2-6;
  /* the way back: a place in the square to its direction, so the dot can be dragged */
  picker(cv2,(ox,oy)=>{
    const r=radius(cv2), m=cv2.clientWidth/2;
    let x=Math.max(-1,Math.min(1,(ox-m)/r)), y=Math.max(-1,Math.min(1,(m-oy)/r));
    const z=1-Math.abs(x)-Math.abs(y);
    if(z<0){ const nx=sign(x)*(1-Math.abs(y)), ny=sign(y)*(1-Math.abs(x)); x=nx; y=ny; }
    az=Math.round(Math.atan2(y,x)*180/Math.PI); el_=Math.round(Math.atan2(z,Math.hypot(x,y))*180/Math.PI); i1.value=az; i2.value=el_; s.paint();
  });
  s.draw=()=>{
    const a=az*Math.PI/180, e=el_*Math.PI/180, R=[Math.cos(e)*Math.cos(a), Math.cos(e)*Math.sin(a), Math.sin(e)];
    const one=Math.abs(R[0])+Math.abs(R[1])+Math.abs(R[2]), q=[R[0]/one, R[1]/one], low=R[2]<-1e-9;
    const o=low?[sign(R[0])*(1-Math.abs(q[1])), sign(R[1])*(1-Math.abs(q[0]))]:q;
    const fg=css("--fg"), mu=css("--muted"), ac=css("--accent");
    const A=fitc(cv1, w=>w), B=fitc(cv2, w=>w), r=radius(cv1), m=A.w/2;
    let g=A.g;
    g.strokeStyle=mu; g.beginPath(); g.arc(m,m,r,0,7); g.stroke(); g.beginPath(); g.ellipse(m,m,r,r*0.35,0,0,7); g.stroke();
    const px=m+R[0]*r, py=m-R[2]*r+R[1]*r*0.35;
    g.strokeStyle=ac; g.lineWidth=2; g.setLineDash(low?[5,4]:[]); g.beginPath(); g.moveTo(m,m); g.lineTo(px,py); g.stroke(); g.setLineDash([]); g.lineWidth=1;
    g.fillStyle=ac; g.beginPath(); g.arc(px,py,5,0,7); g.fill();
    g=B.g; const r2=radius(cv2), m2=B.w/2;
    g.strokeStyle=fg; g.strokeRect(m2-r2,m2-r2,2*r2,2*r2);
    g.strokeStyle=mu; g.beginPath(); g.moveTo(m2,m2-r2); g.lineTo(m2+r2,m2); g.lineTo(m2,m2+r2); g.lineTo(m2-r2,m2); g.closePath(); g.stroke();
    g.fillStyle=ac; g.beginPath(); g.arc(m2+o[0]*r2, m2-o[1]*r2, 6,0,7); g.fill();
    const f=v=>(Math.abs(v)<0.005?0:v).toFixed(2), vec=v=>"("+v.map(f).join(", ")+")";
    t1.textContent=low?"Below the level (dashed).":"Above the level.";
    t2.textContent="The inner diamond holds the upper half of all directions, the four corners the lower half. Drag the dot.";
    t3.innerHTML=`<div class="sline">direction <b>${vec(R)}</b></div>`+
      `<div class="sline">add the sizes of its three parts, signs ignored: <b>${f(one)}</b></div>`+
      `<div class="sline">divide x and y by that: <b>${vec(q)}</b></div>`+
      `<div class="sline${low?"":" off"}">points downward? fold into a corner: <b>${low?vec(o):"not needed"}</b></div>`;
    s.say.textContent="Light arrives at a probe from every direction. Storing it as a small square picture needs a rule that gives each direction its own place in the square; this is the rule in the shader.";
  };
  s.paint();
}

const MAP={sprite:vizSprite, zbias:vizZbias, peel:vizPeel, msaa:vizMsaa, mips:vizMips, octa:vizOcta};
const ART={sprite:"Hero art", zbias:"Hero and wall art", peel:"Hero art", msaa:"Hero art", mips:"Hero art"};
document.querySelectorAll("[data-viz]").forEach(async h=>{ const n=h.dataset.viz; if(!MAP[n]) return; await MAP[n](h); if(ART[n]) artCredit(h,ART[n]); });
})();
