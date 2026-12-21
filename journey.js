/* The model-to-screen diagram of the GPU page: one corner of the hero card through every matrix of the day 366 code, or of the day 375 code with its z bias (P.zb).
   An illustration by the LLM, not the game's output. Needs art_hero.js, snippets_journey.js and hmh.js (the code boxes). */
(function(){
"use strict";
const HOST=document.querySelector('[data-viz="journey"]'); if(!HOST) return;
HOST.classList.add("viz","jviz");
HOST.innerHTML=`  <div class="vtitle">One corner of the hero, from model space to the screen</div>
  <div class="vstage">
    <div class="viewer"><canvas id="j_gl"></canvas><canvas id="j_ov"></canvas><div class="jcap" id="j_cap"></div></div>
    <div class="vbar" id="j_stagebar"></div>
    <input class="scrub" id="j_scrub" type="range" min="0" max="5" step="0.001" value="0" aria-label="journey position">
    <div class="ticks"><span>model</span><span>world</span><span>camera</span><span>clip → cube</span><span>window</span><span>screen</span></div>
    <div class="jpath" id="j_path"></div>
  </div>
  <div class="jpanel" id="j_side">
    <div><div class="pick" id="j_pick"><span>follow corner:</span></div><div class="pick" id="j_amode"><span>matrix in:</span></div><div class="eq" id="j_eq"></div><div class="jent" id="j_ent"></div><div id="j_calc"></div></div>
    <div><div class="jh" id="j_sh"></div><p class="why" id="j_sw"></p><div class="read" id="j_rd"></div></div>
  </div>
  <div class="ctl" id="j_ctl"></div>
`;
artCredit(HOST,"Hero art");
const $=id=>document.getElementById("j_"+id), D2R=Math.PI/180;
const fmt=v=>{ if(!isFinite(v)) return "∞"; let s=(Math.abs(v)<5e-5?0:v).toFixed(3); if(Math.abs(v)>=10000) s=v.toFixed(0); else if(Math.abs(v)>=1000) s=v.toFixed(1); return s; };

/* ================= math: row-major 4x4, column vectors, v' = M v ================= */
const I4=()=>[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
const mul=(A,B)=>{const R=new Array(16).fill(0);for(let r=0;r<4;r++)for(let c=0;c<4;c++){let s=0;for(let k=0;k<4;k++)s+=A[r*4+k]*B[k*4+c];R[r*4+c]=s;}return R;};
const mv=(M,v)=>[0,1,2,3].map(r=>M[r*4]*v[0]+M[r*4+1]*v[1]+M[r*4+2]*v[2]+M[r*4+3]*v[3]);
const Tr=(x,y,z)=>[1,0,0,x, 0,1,0,y, 0,0,1,z, 0,0,0,1];
const Sc=(x,y,z)=>[x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1];
const Rz=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,-s,0,0, s,c,0,0, 0,0,1,0, 0,0,0,1];};
const blend=(M,s)=>{const I=I4();return M.map((v,i)=>(1-s)*I[i]+s*v);};
const colMajor=M=>{const o=new Float32Array(16);for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=M[r*4+c];return o;};
function inv4(M){
  const a=[];for(let r=0;r<4;r++){a.push([M[r*4],M[r*4+1],M[r*4+2],M[r*4+3],r==0?1:0,r==1?1:0,r==2?1:0,r==3?1:0]);}
  for(let c=0;c<4;c++){let p=c;for(let r=c+1;r<4;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;[a[c],a[p]]=[a[p],a[c]];
    const d=a[c][c];for(let k=0;k<8;k++)a[c][k]/=d;
    for(let r=0;r<4;r++)if(r!=c){const f=a[r][c];for(let k=0;k<8;k++)a[r][k]-=f*a[c][k];}}
  const R=[];for(let r=0;r<4;r++)for(let c=0;c<4;c++)R.push(a[r][4+c]);return R;
}
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

/* ================= scene parameters ================= */
const P0={myaw:0,mscale:1,mx:.4,my:2.4,pitch:50,cyaw:0,dist:5.5,focal:1.5,n:1.5,f:14,ortho:false,zb:false};
const P=Object.assign({},P0);
const OV={M1:null,C:null,F:null,V:null}, EDS={M1:new Set(),C:new Set(),F:new Set(),V:new Set()};   // matrices changed by hand
/* run fn with the matrices as they are without the reader's changes */
const withCode=fn=>{const s={...OV};OV.M1=OV.C=OV.F=OV.V=null;try{return fn();}finally{Object.assign(OV,s);}};
const edited=()=>!!(OV.M1||OV.C||OV.F||OV.V);
const ASPECT=16/9, WINW=1280, WINH=720, PX=1/80, DZ=4, TARGET=[0,3,0], KS=.19;   // KS: size of the orthographic view, chosen for the picture
const sat=x=>Math.min(1,Math.max(0,x));
let HERO={w:.8,h:1.8};                           // card size in metres, set when the art is loaded

/* the three code-form matrices (these are the ones the game has) */
/* an upright sprite takes its axes from the camera, as in PushBitmap: XAxis = camera X, YAxis = camera Y; on day 375
   YAxis.z = Lerp(1, 0.8, camera Y.z). s runs from 0 (standing straight, model space) to 1 (the real axes). */
function lean(s){const q=pose(P.pitch*s,P.cyaw*s,[0,0,0]),X=q.X,Y=[q.Y[0],q.Y[1],1+(P.zb?.8:1)*(q.Y[2]-1)],N=q.Z.map(v=>-v);
  return [X[0],N[0],Y[0],0, X[1],N[1],Y[1],0, X[2],N[2],Y[2],0, 0,0,0,1];}
const M1=()=>OV.M1||mul(Tr(P.mx,P.my,0),mul(Rz(P.myaw*D2R),mul(lean(1),Sc(P.mscale,P.mscale,P.mscale))));
function pose(pitch,yaw,pos){
  const p=pitch*D2R,y=yaw*D2R,s=Math.sin(p),c=Math.cos(p),cy=Math.cos(y),sy=Math.sin(y);
  const ry=v=>[v[0]*cy-v[1]*sy, v[0]*sy+v[1]*cy, v[2]];
  const X=ry([1,0,0]),Y=ry([0,s,c]),Z=ry([0,-c,s]);
  const M=I4();[X,Y,Z].forEach((a,r)=>{M[r*4]=a[0];M[r*4+1]=a[1];M[r*4+2]=a[2];M[r*4+3]=-dot3(a,pos);});
  return {M,X,Y,Z};
}
const camPos=()=>{const q=pose(P.pitch,P.cyaw,[0,0,0]);return [TARGET[0]+P.dist*q.Z[0],TARGET[1]+P.dist*q.Z[1],TARGET[2]+P.dist*q.Z[2]];};
const Cm=()=>OV.C||pose(P.pitch,P.cyaw,camPos()).M;                 // world -> camera (CameraTransform, rows = axes)
function Fm(){
  if(OV.F) return OV.F;
  const c=P.focal,b=ASPECT,n=P.n,f=P.f;
  if(P.ortho){const k=c*KS,d=2/(n-f),e=(n+f)/(n-f);return [k,0,0,0, 0,b*k,0,0, 0,0,d,e, 0,0,0,1];}   // OrthographicProjection: last row 0 0 0 1
  const d=(n+f)/(n-f),e=2*f*n/(n-f);return [c,0,0,0, 0,b*c,0,0, 0,0,d,e, 0,0,-1,0];                   // PerspectiveProjection: last row 0 0 -1 0
}
const Vp=()=>OV.V||[WINW/2,0,0,WINW/2, 0,WINH/2,0,WINH/2, 0,0,.5,.5, 0,0,0,1];  // NDC -> window pixels and depth 0..1

/* constant frame changes so the pictures read upright: viewer frame is x right, y into the picture, z up */
const Kc=[1,0,0,0, 0,0,-1,0, 0,1,0,0, 0,0,0,1];        // code camera (x,y,z) -> view (x,-z,y): depth = distance in front
const KcT=[1,0,0,0, 0,0,1,0, 0,-1,0,0, 0,0,0,1];
const Kn=[1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1];         // ndc (x,y,z) -> view (x,z,y): depth axis again points away
const Sp=[PX,0,0,0, 0,PX,0,0, 0,0,DZ,0, 0,0,0,1];

/* the five steps as matrices for the picture, at fraction s of the step (s=1: the real thing) */
function step(j,s){
  if(j===1) s=s*s*(3-2*s);   // same easing as the viewer, so the card and the camera view move together
  if(j===1) return OV.M1? blend(OV.M1,s) : mul(Tr(s*P.mx,s*P.my,0),mul(Rz(s*P.myaw*D2R),mul(lean(s),Sc(1+s*(P.mscale-1),1+s*(P.mscale-1),1+s*(P.mscale-1)))));
  if(j===2){ if(OV.C) return blend(mul(Kc,OV.C),s);
    const cp=camPos(); return mul(Kc,pose(s*P.pitch,s*P.cyaw,[s*cp[0],s*cp[1],s*cp[2]]).M); }
  if(j===3) return blend(mul(Kn,mul(Fm(),KcT)),s);
  if(j===4) return blend(mul(Kn,mul(Sp,mul(Vp(),Kn))),s);
  const k=1-s*.985; return Sc(1,k,1);                   // 5: the picture keeps x and y, depth goes to the depth buffer
}
function chain(t,world){
  const j=Math.min(Math.floor(t)+1,5), s=Math.min(1,Math.max(0,t-(j-1)));
  let H=(world&&j===1)?I4():step(j,s);   // the world itself does not move while the card is being placed in it
  for(let i=j-1;i>=(world?2:1);i--) H=mul(H,step(i,1));
  return {H,j,s};
}

/* ================= art ================= */
function standIn(part){
  const c=document.createElement("canvas");c.width=144;c.height=217;const g=c.getContext("2d");
  const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  if(part==="cape"){g.fillStyle="#3f6f66";g.beginPath();g.moveTo(72,108);g.lineTo(108,176);g.lineTo(36,176);g.closePath();g.fill();}
  if(part==="torso"){g.fillStyle="#8a8f98";g.fillRect(52,140,40,52);}
  if(part==="head"){dot(72,78,38,"#7a4b2a");dot(72,88,30,"#e8b891");dot(61,86,4,"#222");dot(83,86,4,"#222");}
  return c;
}
const loadPart=part=>new Promise(done=>{
  const src=window.HERO_ART&&HERO_ART[part]; if(!src) return done(standIn(part));
  const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=im.width;c.height=im.height;c.getContext("2d").drawImage(im,0,0);done(c);};
  im.onerror=()=>done(standIn(part));im.src=src;
});
async function heroCanvas(){
  const parts=await Promise.all(["torso","cape","head"].map(loadPart));
  let x0=1e9,y0=1e9,x1=0,y1=0;
  parts.forEach(c=>{const d=c.getContext("2d").getImageData(0,0,c.width,c.height);
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d.data[(y*c.width+x)*4+3]>8){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1);}});
  const w=x1-x0,h=y1-y0,out=document.createElement("canvas");out.width=w;out.height=h;const g=out.getContext("2d");
  parts.forEach(c=>g.drawImage(c,-x0,-y0));
  return out;
}

/* ================= WebGL ================= */
const cv=$("gl"), ov=$("ov"), gl=cv.getContext("webgl2",{antialias:true,premultipliedAlpha:true,alpha:true});
const VS=`#version 300 es
in vec3 aPos; in vec2 aUV; in float aDz; uniform mat4 uH; uniform mat4 uVP; uniform vec4 uDisp; out vec2 vUV;
void main(){ vUV=aUV; gl_Position=uVP*(uH*vec4(aPos,1.0)+aDz*uDisp); }`;
const FS_TEX=`#version 300 es
precision mediump float; in vec2 vUV; uniform sampler2D uTex; uniform float uA; out vec4 o;
void main(){ vec4 c=texture(uTex,vUV); if(c.a<0.06) discard; o=c*uA; }`;
const FS_LINE=`#version 300 es
precision mediump float; uniform vec4 uCol; out vec4 o; void main(){ o=uCol; }`;
function prog(vs,fs){const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));return h;};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));
  gl.bindAttribLocation(p,0,"aPos");gl.bindAttribLocation(p,1,"aUV");gl.bindAttribLocation(p,2,"aDz");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;}
const progTex=prog(VS,FS_TEX), progLine=prog(VS,FS_LINE);
/* the shader's z bias: per card corner, how far the clip-space z moves (ModifiedZ); DISP is that move as a direction in the picture's own frame */
let DISP=[0,0,0,0],BIC=[];const ZERO=[0,0,0,0],dzQ=gl.createBuffer(),dzL=gl.createBuffer();
function lineSet(){return {vao:gl.createVertexArray(),buf:gl.createBuffer(),n:0};}
function setLines(o,arr){gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,o.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);o.n=arr.length/3;}
const L={grid:lineSet(),gridOut:lineSet(),frustum:lineSet(),screen:lineSet(),eye:lineSet(),card:lineSet(),axes:lineSet(),board:lineSet(),cam:lineSet()};
const scr={vao:gl.createVertexArray(),buf:gl.createBuffer()};            // the near rectangle, textured with the camera's picture
const full={vao:gl.createVertexArray(),buf:gl.createBuffer()};           // the cube's face, x and y from -1 to 1: the small screen in the corner of the picture
gl.bindVertexArray(full.vao);gl.bindBuffer(gl.ARRAY_BUFFER,full.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,0,0, 1,-1,0,1,0, 1,1,0,1,1, -1,-1,0,0,0, 1,1,0,1,1, -1,1,0,0,1]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
const FW=768,FH=432;let fbo=null,picTex=null;
function initPicture(){
  picTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,picTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,FW,FH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,FW,FH);
  fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,picTex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
let quad={vao:gl.createVertexArray(),buf:gl.createBuffer()}, heroTex=gl.createTexture();

function buildCard(){
  const hw=HERO.w/2,h=HERO.h, v=[-hw,0,0,0,1, hw,0,0,1,1, hw,0,h,1,0, -hw,0,0,0,1, hw,0,h,1,0, -hw,0,h,0,0];
  gl.bindVertexArray(quad.vao);gl.bindBuffer(gl.ARRAY_BUFFER,quad.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
  gl.bindBuffer(gl.ARRAY_BUFFER,dzQ);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(6),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,1,gl.FLOAT,false,4,0);
  const c=[[-hw,0,0],[hw,0,0],[hw,0,h],[-hw,0,h]], seg=[];for(let i=0;i<4;i++){seg.push(...c[i],...c[(i+1)%4]);}
  setLines(L.card,seg);gl.bindBuffer(gl.ARRAY_BUFFER,dzL);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(8),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,1,gl.FLOAT,false,4,0);
  const a=.7; setLines(L.axes,[0,0,0,a,0,0, 0,0,0,0,a,0, 0,0,0,0,0,h*.55]);
  HERO.corners=c;
  const bd=[];for(let i=0;i<=6;i++){const x=-1.5+i*.5;bd.push(x,0,0,x,0,2.5);}for(let i=0;i<=5;i++){const z=i*.5;bd.push(-1.5,0,z,1.5,0,z);}
  setLines(L.board,bd);
  /* the camera drawn as a small body with a lens, in its own frame (code convention: looks down -z) */
  const cm=[],ln=(a,b)=>cm.push(...a,...b),bx=.28,by=.17,z0=.05,z1=.55,lx=.17,ly=.1,zl=-.28;
  const B=[z0,z1].map(z=>[[-bx,-by,z],[bx,-by,z],[bx,by,z],[-bx,by,z]]);
  B.forEach(f=>{for(let i=0;i<4;i++)ln(f[i],f[(i+1)%4]);});for(let i=0;i<4;i++)ln(B[0][i],B[1][i]);
  const rim=[[-lx,-ly,zl],[lx,-ly,zl],[lx,ly,zl],[-lx,ly,zl]],bk=[[-lx,-ly,z0],[lx,-ly,z0],[lx,ly,z0],[-lx,ly,z0]];
  for(let i=0;i<4;i++){ln(rim[i],rim[(i+1)%4]);ln(rim[i],bk[i]);}
  ln([-.07,by,.3],[0,.3,.3]);ln([0,.3,.3],[.07,by,.3]);                     // a small peak on top: which way is up
  setLines(L.cam,cm);
}

/* world geometry that depends on the camera: ground grid (bright where the camera sees it), frustum, near face */
function buildWorld(){
  const C=Cm(),F=Fm(),T=mul(F,C),Ti=inv4(T),Ci0=inv4(C),cp=[Ci0[3]/Ci0[15],Ci0[7]/Ci0[15],Ci0[11]/Ci0[15]],fw=norm([-C[8],-C[9],-C[10]]);   // eye position and view direction, read back from the camera matrix
  /* a matrix that flattens space has no way back: there is no frustum or camera to draw until the entry is changed again */
  if(![...Ti,...cp,...fw].every(isFinite)){WORLD.flat=true;[L.frustum,L.screen,L.eye].forEach(o=>o.n=0);WORLD.noScr=true;return;}
  WORLD.flat=WORLD.noScr=false;
  const planes=[];for(const i of [0,1,2]){for(const sg of [1,-1])planes.push([0,1,2,3].map(k=>T[12+k]+sg*T[i*4+k]));}
  const g=(pl,p)=>pl[0]*p[0]+pl[1]*p[1]+pl[2]*p[2]+pl[3];
  const fwdPl=[fw[0],fw[1],fw[2],-dot3(fw,cp)-1];       // keep >= 1 m in front of the eye so the page stays readable
  const clip=(p0,p1,pls)=>{let a=0,b=1;for(const pl of pls){const g0=g(pl,p0),g1=g(pl,p1);if(g0<0&&g1<0)return null;if(g0<0)a=Math.max(a,g0/(g0-g1));else if(g1<0)b=Math.min(b,g0/(g0-g1));}return a<b?[a,b]:null;};
  const lerp=(p0,p1,t)=>[p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t,p0[2]+(p1[2]-p0[2])*t];
  const inArr=[],outArr=[],push=(arr,a,b)=>arr.push(...a,...b);
  const lines=[];for(let y=-2;y<=12;y++)lines.push([[-6,y,0],[6,y,0]]);for(let x=-6;x<=6;x++)lines.push([[x,-2,0],[x,12,0]]);
  lines.forEach(([p0,p1])=>{
    const k=clip(p0,p1,[fwdPl]);if(!k)return;const q0=lerp(p0,p1,k[0]),q1=lerp(p0,p1,k[1]);
    const m=clip(q0,q1,planes);
    if(!m){push(outArr,q0,q1);return;}
    const a=lerp(q0,q1,m[0]),b=lerp(q0,q1,m[1]);push(inArr,a,b);
    if(m[0]>1e-4)push(outArr,q0,a);if(m[1]<1-1e-4)push(outArr,b,q1);
  });
  setLines(L.grid,inArr);setLines(L.gridOut,outArr);
  const cor=[];for(const z of[-1,1])for(const y of[-1,1])for(const x of[-1,1]){const w=mv(Ti,[x,y,z,1]);cor.push([w[0]/w[3],w[1]/w[3],w[2]/w[3]]);}
  const idx=(x,y,z)=>(z+1)/2*4+(y+1)/2*2+(x+1)/2;
  const e=[];const edge=(a,b)=>e.push(...cor[a],...cor[b]);
  for(const z of[-1,1]){edge(idx(-1,-1,z),idx(1,-1,z));edge(idx(1,-1,z),idx(1,1,z));edge(idx(1,1,z),idx(-1,1,z));edge(idx(-1,1,z),idx(-1,-1,z));}
  for(const y of[-1,1])for(const x of[-1,1])edge(idx(x,y,-1),idx(x,y,1));
  setLines(L.frustum,e);
  const nf=[];for(let i=0;i<4;i++){const a=[[-1,-1],[1,-1],[1,1],[-1,1]][i],b=[[-1,-1],[1,-1],[1,1],[-1,1]][(i+1)%4];nf.push(...cor[idx(a[0],a[1],-1)],...cor[idx(b[0],b[1],-1)]);}
  setLines(L.screen,nf);
  const ey=[];for(const [x,y] of[[-1,-1],[1,-1],[1,1],[-1,1]])ey.push(...cp,...cor[idx(x,y,-1)]);
  setLines(L.eye,ey);
  WORLD.eye=cp;WORLD.fwd=fw;
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]],uv=[[0,0],[1,0],[1,1],[0,1]],V=[];
  [0,1,2,0,2,3].forEach(k=>V.push(...cor[idx(q[k][0],q[k][1],-1)],...uv[k]));
  gl.bindVertexArray(scr.vao);gl.bindBuffer(gl.ARRAY_BUFFER,scr.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
  WORLD.scrTL=cor[idx(-1,1,-1)];
}
const WORLD={eye:[0,0,0],fwd:[0,1,0],scrTL:[0,0,0]};

/* ================= the viewer (an ordinary orbiting camera) ================= */
const KF0=[ // target, distance, azimuth, elevation (and vertical half field of view) per stage
  {t:[0,0,.9],d:4.6,az:0,el:0},                 // 0 model: front-on, like a drawing board
  {t:[.5,3.2,1.4],d:17,az:72,el:12},             // 1 world: from the side, like the z-bias diagram
  null,                                         // 2 camera: filled in by kf(), it sits at the camera's eye
  {t:[0,0,0],d:6.6,az:36,el:18},                // 3 cube
  {t:[8,2,3.4],d:31,az:52,el:20},               // 4 window
  {t:[8,.2,4.5],d:24,az:0,el:0},                // 5 screen
];
function kf(i){
  if(i!==2) return KF0[i];
  if(P.ortho){const hH=1/(P.focal*KS*ASPECT),d=70;return {t:[0,P.dist*.45,0],d:P.dist*.45+70,az:0,el:0,fov:Math.atan(hH/(P.dist*.45+70))/D2R};}   // orthographic: stand far back and zoom in, the nearest a perspective viewer gets
  const cf=Math.atan(1/(ASPECT*P.focal))/D2R,off=sat(Math.hypot(user.az,user.el)/12+Math.abs(user.zoom-1)*3);
  return {t:[0,P.dist*.45,0],d:P.dist*.45,az:0,el:0,fov:cf+(34-cf)*off};      // perspective: the eye is the camera, same field of view; it widens once you step out
}
const user={az:0,el:0,zoom:1};
let VEYE=[0,0,0];
function viewer(t){
  const i=Math.min(4,Math.floor(t)),u=t-i,w=u*u*(3-2*u),A=kf(i),B=kf(i+1),mix=(a,b)=>a+(b-a)*w;
  const tg=[0,1,2].map(k=>mix(A.t[k],B.t[k])),d=mix(A.d,B.d)*user.zoom,az=(mix(A.az,B.az)+user.az)*D2R,el=Math.max(-85,Math.min(85,mix(A.el,B.el)+user.el))*D2R;
  const eye=[tg[0]+d*Math.sin(az)*Math.cos(el),tg[1]-d*Math.cos(az)*Math.cos(el),tg[2]+d*Math.sin(el)];VEYE=eye;
  const f=norm([tg[0]-eye[0],tg[1]-eye[1],tg[2]-eye[2]]),s=norm(cross(f,[0,0,1])),u2=cross(s,f);
  const V=[s[0],s[1],s[2],-dot3(s,eye), u2[0],u2[1],u2[2],-dot3(u2,eye), -f[0],-f[1],-f[2],dot3(f,eye), 0,0,0,1];
  const asp=cv.width/cv.height,th=Math.tan(mix(A.fov||16,B.fov||16)*D2R),n=.1,fa=300;
  const Pm=[1/(asp*th),0,0,0, 0,1/th,0,0, 0,0,(fa+n)/(n-fa),2*fa*n/(n-fa), 0,0,-1,0];
  return mul(Pm,V);
}

/* ================= state & drawing ================= */
let tNow=0,dirty=true,sel=0,tex=null;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const probe=document.createElement("canvas").getContext("2d");
function rgb(name){probe.fillStyle=css(name);const s=probe.fillStyle;if(s[0]==="#")return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);const m=s.match(/[\d.]+/g);return [m[0]/255,m[1]/255,m[2]/255];}
function fit(){const dpr=window.devicePixelRatio||1,r=cv.parentElement.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.width*9/16*dpr);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;ov.width=w;ov.height=h;dirty=true;}}
function drawLines(o,H,col,a){if(!o.n||a<=0.001)return;gl.useProgram(progLine);gl.bindVertexArray(o.vao);
  gl.uniformMatrix4fv(gl.getUniformLocation(progLine,"uH"),false,colMajor(H));
  gl.uniform4fv(gl.getUniformLocation(progLine,"uDisp"),DISP);gl.uniform4f(gl.getUniformLocation(progLine,"uCol"),col[0]*a,col[1]*a,col[2]*a,a);gl.drawArrays(gl.LINES,0,o.n);}
const FADE={cam:0,scr:0};
function setVP(M){for(const pg of [progLine,progTex]){gl.useProgram(pg);gl.uniformMatrix4fv(gl.getUniformLocation(pg,"uVP"),false,colMajor(M));}}
function drawTextured(vao,tx,H,a,count){gl.useProgram(progTex);gl.uniformMatrix4fv(gl.getUniformLocation(progTex,"uH"),false,colMajor(H));gl.uniform1f(gl.getUniformLocation(progTex,"uA"),a);gl.uniform4fv(gl.getUniformLocation(progTex,"uDisp"),DISP);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx);gl.uniform1i(gl.getUniformLocation(progTex,"uTex"),0);gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,count);}
/* what the game camera sees, rendered with the real F·C (and the card's model matrix): this is the picture that goes into the little rectangle */
function renderPicture(s1){
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,FW,FH);
  const bg=rgb("--panel");gl.clearColor(bg[0],bg[1],bg[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  setVP(mul(Fm(),Cm()));
  drawLines(L.grid,I4(),rgb("--muted"),.85);
  drawTextured(quad.vao,heroTex,step(1,s1),1,6);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);
}
/* 0 when the viewer sits in the camera's eye (looking through it), 1 once it has stepped out and can see the camera */
function viewFade(wor){
  if(tNow>=3) return 1;
  const H=tNow>=2?chain(2,true).H:wor.H,e=WORLD.eye,f=WORLD.fwd,o=mv(H,[e[0],e[1],e[2],1]),o2=mv(H,[e[0]+f[0],e[1]+f[1],e[2]+f[2],1]);
  const d=norm([o2[0]-o[0],o2[1]-o[1],o2[2]-o[2]]),v=[VEYE[0]-o[0],VEYE[1]-o[1],VEYE[2]-o[2]],t=dot3(v,d);
  const perp=Math.hypot(v[0]-t*d[0],v[1]-t*d[1],v[2]-t*d[2]),dist=Math.hypot(...v);
  let k=sat((perp-.4)/1.6);if(!P.ortho)k=Math.max(k,sat((dist-1.2)/1.5));
  return k+(1-k)*sat(tNow-2);
}
function frame(){
  fit();renderPicture(sat(tNow));gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const VP=viewer(tNow);setVP(VP);
  const fg=rgb("--fg"),mu=rgb("--muted"),ac=rgb("--accent");
  const obj=chain(tNow,false),wor=chain(tNow,true);
  const worldA=sat(tNow),boardA=sat(1-tNow);                       // the world fades in while the card moves into it; the drawing board fades out
  const vf=viewFade(wor);
  const eyeK=obj.j===3?1-obj.s:(obj.j<3?1:0);                     // the eye is at infinity after the divide
  const camK=obj.j===3?Math.max(0,1-2*obj.s):(obj.j<3?1:0);
  drawLines(L.board,obj.H,mu,.5*boardA);
  drawLines(L.gridOut,wor.H,mu,.35*worldA);
  drawLines(L.grid,wor.H,ac,.55*worldA);
  drawLines(L.frustum,wor.H,mu,.8*worldA*(.2+.8*vf));
  drawLines(L.screen,wor.H,ac,.95*worldA*(.2+.8*vf));
  if(!P.ortho&&eyeK>.02&&!(obj.j===3&&obj.s>.985))drawLines(L.eye,wor.H,mu,.5*worldA*eyeK*vf);
  let Ci=null;try{Ci=inv4(Cm());}catch(e){}
  FADE.cam=worldA*camK*vf;
  if(Ci&&Ci.every(isFinite)&&FADE.cam>.01)drawLines(L.cam,mul(wor.H,Ci),fg,.9*FADE.cam);
  drawLines(L.axes,obj.H,fg,.7);
  /* the card is drawn with the shader's z bias: after the projection step its corners move in depth by dz */
  BIC=biasInfo();const dz=BIC.map(b=>b.dz);
  gl.bindBuffer(gl.ARRAY_BUFFER,dzQ);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,1,2,0,2,3].map(i=>dz[i])),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,dzL);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,1,1,2,2,3,3,0].map(i=>dz[i])),gl.DYNAMIC_DRAW);
  DISP=mv(obj.j>=4?step(obj.j,obj.s):I4(),[0,obj.j<3?0:obj.j===3?obj.s:1,0,0]);
  drawLines(L.card,obj.H,ac,1);
  if(tex)drawTextured(quad.vao,heroTex,obj.H,1,6);
  DISP=ZERO;
  /* the picture on the near rectangle; see-through once the cube is shown so the card stays visible behind it */
  FADE.scr=worldA*vf*(1-.4*sat(tNow-2)+.4*sat(tNow-4));
  if(FADE.scr>.02&&!WORLD.noScr){gl.depthMask(FADE.scr>=.99);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,2);
    drawTextured(scr.vao,picTex,wor.H,FADE.scr,6);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);}
  drawInset();
  overlay(VP,obj,wor);
}
/* the screen in the corner of the picture: always the finished result, also while an earlier step is shown; at the last step the picture itself is the screen */
const insetA=()=>1-sat((tNow-4.2)/.5);
function insetRect(w){const iw=w<480?80:Math.round(w*.25),ih=Math.round(iw*9/16);return {x:w-iw-12,y:12,w:iw,h:ih};}
function drawInset(){
  const a=insetA();if(a<=.02)return;
  if(tNow<1)renderPicture(1);
  const dpr=window.devicePixelRatio||1,R=insetRect(cv.width/dpr),box=[R.x*dpr,cv.height-(R.y+R.h)*dpr,R.w*dpr,R.h*dpr].map(Math.round),bg=rgb("--panel"),V=Vp();
  gl.viewport(...box);gl.enable(gl.SCISSOR_TEST);gl.scissor(...box);gl.disable(gl.DEPTH_TEST);
  gl.clearColor(bg[0]*a,bg[1]*a,bg[2]*a,a);gl.clear(gl.COLOR_BUFFER_BIT);
  setVP(I4());drawTextured(full.vao,picTex,[V[0]*2/WINW,0,0,V[3]*2/WINW-1, 0,V[5]*2/WINH,0,V[7]*2/WINH-1, 0,0,0,0, 0,0,0,1],a,6);
  gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,cv.width,cv.height);
}
/* the card's four corners as window pixels (null: not in front of the camera) */
function cardPixels(){const m1=M1(),T=mul(Fm(),Cm()),V=Vp();return HERO.corners.map(c=>{const q=mv(T,mv(m1,[c[0],c[1],c[2],1]));return q[3]>1e-6?mv(V,[q[0]/q[3],q[1]/q[3],0,1]):null;});}
function outline(g,pts){g.beginPath();for(let i=0;i<4;i++){const a=pts[i],b=pts[(i+1)%4];if(a&&b){g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);}}g.stroke();}
function overlay(VP,obj,wor){
  const g=ov.getContext("2d"),W=ov.width,Hh=ov.height,dpr=window.devicePixelRatio||1;g.clearRect(0,0,W,Hh);g.save();g.scale(dpr,dpr);
  const w=W/dpr,h=Hh/dpr,proj=(H,p,dz)=>{const v=mv(H,[p[0],p[1],p[2],1]);if(dz)for(let k=0;k<4;k++)v[k]+=dz*DISP[k];const q=mv(VP,v);if(q[3]<=1e-6)return null;return [(q[0]/q[3]*.5+.5)*w,(1-(q[1]/q[3]*.5+.5))*h];};
  const ac=css("--accent"),fg=css("--fg"),mu=css("--muted");
  g.font="12px system-ui";
  const a=.7,hh=HERO.h*.55;[["x",[a,0,0]],["y",[0,a,0]],["z",[0,0,hh]]].forEach(([n,p])=>{const q=proj(obj.H,p);if(q){g.fillStyle=mu;g.textAlign="left";g.fillText(n,q[0]+4,q[1]-3);}});
  DISP=mv(obj.j>=4?step(obj.j,obj.s):I4(),[0,obj.j<3?0:obj.j===3?obj.s:1,0,0]);const c=HERO.corners[sel],q=proj(obj.H,c,(BIC[sel]||{}).dz);DISP=ZERO;
  /* where the card stands without the reader's changes: a dashed outline, and a line from its corner to the corner now */
  if(edited()){
    const gp=withCode(()=>{const o=chain(tNow,false),b=biasInfo();DISP=mv(o.j>=4?step(o.j,o.s):I4(),[0,o.j<3?0:o.j===3?o.s:1,0,0]);const r=HERO.corners.map((k,i)=>proj(o.H,k,b[i].dz));DISP=ZERO;return r;});
    g.strokeStyle=fg;g.globalAlpha=.75;g.lineWidth=1;g.setLineDash([5,4]);outline(g,gp);
    if(q&&gp[sel]&&Math.hypot(q[0]-gp[sel][0],q[1]-gp[sel][1])>12){g.beginPath();g.arc(gp[sel][0],gp[sel][1],5,0,7);g.stroke();g.strokeStyle=ac;g.setLineDash([2,3]);g.beginPath();g.moveTo(gp[sel][0],gp[sel][1]);g.lineTo(q[0],q[1]);g.stroke();}
    g.setLineDash([]);g.globalAlpha=1;
  }
  if(q){g.strokeStyle=ac;g.lineWidth=2;g.beginPath();g.arc(q[0],q[1],8,0,7);g.stroke();g.fillStyle=ac;g.beginPath();g.arc(q[0],q[1],2.5,0,7);g.fill();}
  g.fillStyle=mu;g.textAlign="center";
  if(FADE.cam>.3){const q=proj(wor.H,WORLD.eye);if(q)g.fillText("camera",q[0],q[1]+20);}
  /* stage 4: label the window box so the numbers in the panel can be found in the picture */
  const A4=sat((tNow-3.7)/.3)*(1-sat((tNow-4.1)/.5));
  if(A4>.02){
    const boxH=tNow>4?step(5,sat(tNow-4)):I4(),bp=(px,py,d)=>proj(boxH,[px*PX,d*DZ,py*PX]),N=numbers(),dep=N.p4[2];
    g.globalAlpha=A4;g.font="11.5px system-ui";g.fillStyle=mu;
    [0,640,1280].forEach(px=>{const q=bp(px,0,0);if(q){g.textAlign="center";g.fillText(px===1280?"1280 px":String(px),q[0],q[1]+15);}});
    [0,360,720].forEach(py=>{const q=bp(0,py,0);if(q){g.textAlign="right";g.fillText(py===720?"720 px":String(py),q[0]-6,q[1]+4);}});
    if(OV.V){g.strokeStyle=fg;g.lineWidth=1;g.setLineDash([5,4]);outline(g,[[0,0],[1280,0],[1280,720],[0,720]].map(k=>bp(k[0],k[1],0)));g.setLineDash([]);}
    [0,.5,1].forEach(d=>{const q=bp(1280,0,d);if(q){g.textAlign="left";g.fillText(d===0?"depth 0 (near plane)":d===1?"depth 1 (far plane)":"0.5",q[0]+7,q[1]+4);}});
    const qc=bp(N.p4[0],N.p4[1],dep),qf=bp(N.p4[0],0,dep),qd=bp(1280,0,dep);
    if(qc&&qf&&qd){g.strokeStyle=ac;g.lineWidth=1;g.setLineDash([4,4]);g.beginPath();g.moveTo(qc[0],qc[1]);g.lineTo(qf[0],qf[1]);g.lineTo(qd[0],qd[1]);g.stroke();g.setLineDash([]);
      g.fillStyle=ac;g.beginPath();g.arc(qd[0],qd[1],3.5,0,7);g.fill();g.textAlign="right";g.fillText("depth "+dep.toFixed(2),qd[0]-8,qd[1]-7);
      g.fillText(`pixel (${Math.floor(N.p4[0])}, ${Math.floor(N.p4[1])})`,qc[0]+16,qc[1]-26);}
    g.globalAlpha=1;
  }
  const ia=insetA();
  if(ia>.02){
    const R=insetRect(w),to=k=>k&&[R.x+k[0]/WINW*R.w,R.y+R.h-k[1]/WINH*R.h],now=cardPixels().map(to);
    g.globalAlpha=ia;g.save();g.beginPath();g.rect(R.x,R.y,R.w,R.h);g.clip();g.lineWidth=1;
    if(edited()){g.strokeStyle=fg;g.setLineDash([3,3]);outline(g,withCode(cardPixels).map(to));g.setLineDash([]);}
    g.strokeStyle=ac;outline(g,now);
    if(now[sel]){g.fillStyle=ac;g.beginPath();g.arc(now[sel][0],now[sel][1],3,0,7);g.fill();}
    g.restore();g.strokeStyle=mu;g.lineWidth=1;g.strokeRect(R.x+.5,R.y+.5,R.w-1,R.h-1);
    g.font="11.5px system-ui";g.textAlign="right";g.fillStyle=mu;g.fillText(w<480?"screen":"result on the screen",R.x+R.w,R.y+R.h+15);
    if(WORLD.flat&&w>=480){g.fillStyle=fg;g.fillText("a matrix flattens space: no frustum to draw",R.x+R.w,R.y+R.h+31);}
    g.globalAlpha=1;
  }
  g.restore();
}
function mark(){dirty=true;}
function loop(){if(dirty){dirty=false;try{frame();}catch(e){console.error(e);}}requestAnimationFrame(loop);}

/* ================= panel: current step with the real numbers ================= */
const NAMES=[["x","y","z","1"],["x_world","y_world","z_world","w_world"],["x_camera","y_camera","z_camera","w_camera"],["x_c","y_c","z_c","w_c"],["x_w","y_w","depth","1"]];
const STEP=[
 {h:"Model space",why:"The card is described around its own origin, at its feet: x across, y through the card from front to back, z up. The world is not involved yet."},
 {h:"Model → world",why:""},
 {h:"World → camera",why:"CameraTransform: the camera's three axes are the rows, the last column is −(axes · camera position). The whole world is moved so the camera sits at the origin. In the code the camera looks down −z; the picture shows depth as distance in front of the camera, so it points forward."},
 {h:"Projection, then divide by w",why:"PerspectiveProjection makes four numbers; the hardware then divides x, y and z by the fourth. The frustum becomes the cube [−1, 1]³ and far things shrink toward the middle. Depth is squeezed toward +1. Two things go beyond the matrix. The game multiplies this matrix and the camera matrix into one (SetCameraTransform), so the shader gets a single Transform. And the shader does not keep z: it takes the depth from the corner lifted by ZBias and keeps x, y and w (ModifiedZ). ZBias is 0 for a card's bottom corners and half its height for the top ones, so the top of an upright sprite gets the depth of a point higher up. In the episodes (by the end of each day's source): day 368, the corners carry ZBias as their fourth number; day 369, the vertex shader lifts the corner and takes z from it; day 374, Debugging Z Transform and Bias, adds ModifiedZ so that the divide gives the lifted corner's depth, and ZBias becomes half the height. Switch to day 366 to see the plain matrix."},
 {h:"Viewport: cube → window",why:"The cube's numbers from −1 to 1 are turned into the numbers the screen and the depth buffer use. x and y become pixels of a 1280 × 720 window (glViewport in the code). z becomes a depth between 0 (the near plane) and 1 (the far plane). Nothing is drawn differently: the cube is stretched into a box. The box's wide face is the window; its third axis is depth, which is not a place on the screen but the number the depth test compares. That depth mapping is OpenGL's default; it is not written in the game's code."},
 {h:"Screen",why:"The rasteriser fills the pixels the card covers and reads the picture for each. Depth is not drawn; it goes to the depth buffer for the depth test. Dropping the depth axis gives the picture on screen."},
];
/* the text of a step, for the day whose code is shown */
function whyOf(sh){
  if(sh===1) return P.zb
    ? "The model matrix scales, turns and moves the card to where it stands. The game has no such matrix; it does this step on the CPU, in PushBitmap: a card's corners are a base point (MinP) plus its horizontal and vertical axes (XAxis, YAxis), which already hold the size. An upright sprite takes both axes from the camera, so the card leans back to face it. On day 375 the height of the up axis goes only 0.8 of the way from upright to the camera's. The values relate to the columns like this: XAxis = width × column 1, YAxis = height × column 3, MinP = column 4 − XAxis ÷ 2, because the card's origin is its bottom centre and MinP is its bottom-left corner."
    : "The model matrix scales, turns and moves the card to where it stands. The game has no such matrix; it does this step on the CPU. PushBitmap stores a base point (P) and the card's horizontal and vertical axes (XAxis, YAxis), which already hold the size, and the OpenGL code adds them up into the four corners. An upright sprite takes both axes from the camera, so the card leans back to face it. The values relate to the columns like this: XAxis = width × column 1, YAxis = height × column 3, P = column 4 − XAxis ÷ 2, because the card's origin is its bottom centre and P is its bottom-left corner.";
  if(sh===3&&!P.ortho&&P.zb&&ALG) return "PerspectiveProjection makes four numbers; the hardware then divides x, y and z by the fourth. The game multiplies this matrix and the camera matrix into one (SetCameraTransform). On day 375 the shader keeps x, y and w, but takes the depth from the corner lifted by ZBias: 0 for a card's bottom corners, half its height for the top ones.";
  if(sh===3&&!P.ortho&&!P.zb) return "PerspectiveProjection makes four numbers; the hardware then divides x, y and z by the fourth. The frustum becomes the cube [−1, 1]³ and far things shrink toward the middle. Depth is squeezed toward +1. The game multiplies this matrix and the camera matrix into one (SetCameraTransform) and loads the result, so OpenGL applies a single matrix to every corner. Here the two are kept apart to show what each does.";
  return ((sh===3&&P.ortho)?STEP3O:STEP[sh]).why;
}
const STEP3O={h:"Projection (orthographic), then divide by w",why:"The orthographic matrix only scales and shifts. Its last row is (0, 0, 0, 1), so w stays 1 and the divide changes nothing. The frustum is a box, so it becomes the cube by a plain stretch, and things do not shrink with distance."};
const HINT=["Seen front-on. Drag to turn the card, use the mouse wheel to zoom.",
 "Seen from the side. The small rectangle in front of the camera is the screen it draws on.",
 "You are looking through the camera. Drag to step out and look at the camera itself: the rectangle in front of it shows the picture it makes.",
 "Drag to look at the cube from other sides. The picture on its near face is what ends up on the screen.","The box is the window: 1280 pixels wide, 720 high, and its third axis is depth, from 0 (near plane) to 1 (far plane). Dashed line: the ring's depth, carried to the depth ruler.","The finished picture. Depth is not drawn: it went to the depth buffer. What is left is where the card's pixels land on the screen and what colour each gets."];
const NOTE3O=[`x is scaled by the size factor k (${KS}·c here)`,"y is scaled by b times that","z becomes d·z + e: the depth, from −1 at the near plane to 1 at the far plane","the row is (0 0 0 1): w stays 1, so there is nothing to divide by"];
const NOTE={
 1:["Where the corner lands left–right in the world: its x is carried along the card's x axis, its z along the up axis, and the origin's x is added once (the 1 in the vector makes the last column count once)","Where the corner lands in depth (away from the viewer) in the world. The same sum with the second row: the card leans back, so its up axis carries its top corners away from the viewer","Where the corner lands in height. The card's up axis carries its z, less than its full height because the card leans; the origin's height is added last (0 on the ground)","The last row is (0 0 0 1): it keeps the fourth number at 1 so the next matrix can still move the point"],
 2:["row 1 is the camera's X axis in world coordinates: how far the point is from the camera along it","row 2 is the camera's Y axis (up on the screen)","row 3 is the camera's Z axis, pointing back to the viewer, so things in front get a negative z","keeps the fourth number at 1"],
 3:["x is scaled by a·c (a = 1)","y is scaled by b·c (b = width ÷ height)","z becomes d·z + e; divided by w that is the plain depth; the shader replaces it for corners with a ZBias (move off the row to see how)","w becomes −z, the distance in front of the camera. This one row makes it a perspective divide"],
 4:["x_w = (x/w + 1) · W/2","y_w = (y/w + 1) · H/2","depth = (z/w + 1) / 2: the number stored in the depth buffer, 0 at the near plane and 1 at the far plane","keeps the fourth number at 1"],
};
/* the vertex shader of day 375: z is taken from the corner lifted by ZBias (0.5 x the card's height for the top corners), x, y and w from the corner itself */
function biasInfo(){
  const m1=M1(),FC=mul(Fm(),Cm()),Hw=HERO.h*P.mscale;                                     // Height is a number of its own in the code: changing the axes does not change it
  return HERO.corners.map((c,i)=>{
    const b=(P.zb&&i>=2)?.5*Hw:0,pw=mv(m1,[c[0],c[1],c[2],1]),a=mv(FC,pw),l=mv(FC,[pw[0],pw[1],pw[2]+b,pw[3]]);
    if(!b||!(Math.abs(l[3])>1e-9))return {b,dz:0,lz:a[2],lw:a[3],mz:a[2]};
    const mz=(a[3]/l[3])*l[2];return {b,dz:isFinite(mz)?mz-a[2]:0,lz:l[2],lw:l[3],mz:isFinite(mz)?mz:a[2]};});
}
function numbers(){
  const c=HERO.corners[sel],p0=[c[0],c[1],c[2],1],m1=M1(),p1=mv(m1,p0),C=Cm(),p2=mv(C,p1),F=Fm(),p3=mv(F,p2),w=p3[3],bi=biasInfo()[sel],p3s=[p3[0],p3[1],bi.mz,p3[3]],p3n=[p3s[0]/w,p3s[1]/w,p3s[2]/w,1],p4=mv(Vp(),p3n);
  return {p0,p1,p2,p3,p3s,bi,p3n,p4,m1,C,F,Vp:Vp()};
}
function buildPanel(){
  $("eq").innerHTML=`<div id="j_mwrap"></div><span class="op">×</span><div class="vec" id="j_vin"></div><span class="op">=</span><div class="vec" id="j_vout"></div><div class="name" id="j_nmat"><span id="j_nmt"></span> <button type="button" id="j_undo">undo changes</button></div><span></span><div class="name" id="j_nin"></div><span></span><div class="name" id="j_nout"></div><div class="cd" id="j_cmat"></div><span></span><div class="cd" id="j_cin"></div><span></span><div class="cd" id="j_cout"></div>`;
}
/* the corner's numbers at every stage, side by side; what the reader's changes have moved is in the accent colour */
const PATH=[["model","x","y","z","w"],["world","x","y","z","w"],["camera","x","y","z","w"],["cube (÷ w)","x/w","y/w","z/w","w"],["window px","x","y","depth",""],["screen","","","",""]];
$("path").innerHTML=PATH.map((p,i)=>`<button type="button" data-p="${i}"><span class="ph">${i?"→ ":""}${p[0]}</span>${i<5?p.slice(1).map(l=>`<span class="pr"><i>${l}</i><b></b></span>`).join(""):`<span class="px"></span>`}</button>`).join("");
const inCube=N=>N.p3[3]>0&&[0,1,2].every(k=>Math.abs(N.p3n[k])<=1+1e-9);
function pathRows(){const N=numbers();return {ok:inCube(N),v:[N.p0,N.p1,N.p2,[N.p3n[0],N.p3n[1],N.p3n[2],N.p3[3]],[N.p4[0],N.p4[1],N.p4[2]]].map(r=>r.map(fmt)),px:[N.p4[0],N.p4[1]]};}
function path(sh){
  const now=pathRows(),was=edited()?withCode(pathRows):now;
  [...$("path").children].forEach((b,i)=>{
    b.classList.toggle("on",i===sh);
    if(i<5){[...b.querySelectorAll("b")].forEach((e,k)=>{const t=now.v[i][k]||"";if(e.textContent!==t)e.textContent=t;e.classList.toggle("ch",t!==(was.v[i][k]||""));});return;}
    const e=b.querySelector(".px"),t=now.ok?`pixel<br><b>${Math.floor(now.px[0])}, ${Math.floor(now.px[1])}</b>`:`<b>cut off</b><br>outside the cube`;
    if(e.dataset.t!==t){e.dataset.t=t;e.innerHTML=t;}e.classList.toggle("ch",now.ok!==was.ok||[0,1].some(k=>Math.floor(now.px[k])!==Math.floor(was.px[k])));
  });
}
$("path").onclick=e=>{const b=e.target.closest("[data-p]");if(b)goTo(+b.dataset.p,900);};
/* ---- the matrix in letters: the same entries, written with the names they are worked out from ----
   m: the entry as it is shown in the matrix; x: the same entry written out further, for the line under the matrix;
   leg: what the letters stand for, [letter, meaning, value]. X, Y, Z, P, a, b, c, d, e, n, f are the names in the game's code. */
let ALG=false;
const it=(l,s)=>`<i>${l}</i>${s?`<sub>${s}</sub>`:""}`, frac=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const minus=s=>s.replace(/^-/,"−"), num=v=>minus(fmt(v)), vecv=v=>`(${v.map(num).join(", ")})`;
const symb=s=>s==="1"||s==="depth"?s:s.replace(/([xyzw])(?:_(\w+))?/g,(m,l,k)=>it(l,k));      // x_world -> x with a small "world"
const AX=["x","y","z"];
function letters(jj){
  const al=it("α"),ph=it("φ"),th=it("θ"),s=it("s"),deg=v=>num(v).replace(/\.?0+$/,"")+"°",Z="0",O="1";
  if(jj===1){
    const M=withCode(M1),t=`(${ph} + ${th})`,up=P.zb?`0.2 + 0.8·cos ${al}`:`cos ${al}`,col=c=>[0,1,2].map(r=>M[r*4+c]/P.mscale);
    const U=[`cos${t}`,`sin${t}`,Z],N=[`−cos ${al}·sin${t}`,`cos ${al}·cos${t}`,`−sin ${al}`],V=[`−sin ${al}·sin${t}`,`sin ${al}·cos${t}`,up],m=[],x=[];
    AX.forEach((a,r)=>{m.push(`${s}·${it("U",a)}`,`${s}·${it("N",a)}`,`${s}·${it("V",a)}`,it("O",a));
      const e=k=>k===Z?Z:/^0\.2/.test(k)?`${s}·(${k})`:k[0]==="−"?`−${s}·${k.slice(1)}`:`${s}·${k}`;x.push(e(U[r]),e(N[r]),e(V[r]),"");});
    return {m:[...m,Z,Z,Z,O],x:[...x,"","","",""],leg:[
      [it("U"),"the card’s x axis",vecv(col(0)),`(${U.join(", ")})`],[it("V"),"its up axis",vecv(col(2)),`(${V.join(", ")})`],
      [it("N"),`through the card, front to back, always times ${it("y")} = 0`,vecv(col(1))],[it("O"),"the card’s origin",vecv([M[3],M[7],M[11]])],
      [s,"scale of the card",num(P.mscale)],[th,"turn of the card",deg(P.myaw)],[`${ph}, ${al}`,"turn and tilt of the camera",`${deg(P.cyaw)}, ${deg(P.pitch)}`]]};
  }
  if(jj===2){
    const q=pose(P.pitch,P.cyaw,[0,0,0]),p=camPos(),m=[],x=[],R=[["X",[`cos ${ph}`,`sin ${ph}`,Z],q.X],["Y",[`−sin ${al}·sin ${ph}`,`sin ${al}·cos ${ph}`,`cos ${al}`],q.Y],["Z",[`cos ${al}·sin ${ph}`,`−cos ${al}·cos ${ph}`,`sin ${al}`],q.Z]];
    R.forEach(([n,e])=>{AX.forEach((a,c)=>{m.push(it(n,a));x.push(e[c]);});m.push(`−${it(n)}·${it("P")}`);x.push(`−(${AX.map(a=>it(n,a)+"·"+it("P",a)).join(" + ")})`);});
    return {m:[...m,Z,Z,Z,O],x:[...x,"","","",""],leg:[
      ...R.map(([n,e,v],i)=>[it(n),["the camera’s right","the camera’s up","the camera’s back"][i],vecv(v),`(${e.join(", ")})`]),
      [it("P"),"where the camera is",vecv(p),`(0, 3, 0) + ${it("r")}·${it("Z")}`],[ph,"turn of the camera",deg(P.cyaw)],[al,"tilt below the horizontal; the code’s pitch is 90° − "+al,deg(P.pitch)],[it("r"),"distance from (0, 3, 0), the point it looks at",num(P.dist)]]};
  }
  if(jj===3){
    const F=withCode(Fm),n=it("n"),f=it("f"),c=it("c"),b=it("b"),d=it("d"),e=it("e"),k=it("k"),a=it("a"),nf=`${n} − ${f}`,o=P.ortho;
    const D=o?["2",nf]:[`${n} + ${f}`,nf],E=o?[`${n} + ${f}`,nf]:[`2·${f}·${n}`,nf],sl=q=>(q[0].length>1&&q[0].includes(" ")?`(${q[0]})`:q[0])+` ÷ (${q[1]})`;
    return {m:o?[k,Z,Z,Z, Z,`${b}·${k}`,Z,Z, Z,Z,d,e, Z,Z,Z,O]:[`${a}·${c}`,Z,Z,Z, Z,`${b}·${c}`,Z,Z, Z,Z,d,e, Z,Z,"−1",Z],
      x:["","","","","","","","","","",sl(D),sl(E),"","","",""],leg:[
      o?[k,`${KS}·${c}, the size of the view, chosen for this picture (1 in the code)`,num(F[0])]:[a,"1 in the code","1"],
      [b,"width ÷ height of the window",num(ASPECT)],...(o?[]:[[c,"focal length",num(P.focal)]]),
      [d,frac(...D),num(F[10])],[e,frac(...E),num(F[11])],[`${n}, ${f}`,"distance of the near and the far plane",`${num(P.n)}, ${num(P.f)}`]]};
  }
  const W=it("W"),H=it("H"),h2=frac("1","2");
  return {m:[`${W}/2`,Z,Z,`${W}/2`, Z,`${H}/2`,Z,`${H}/2`, Z,Z,h2,h2, Z,Z,Z,O],x:new Array(16).fill(""),leg:[
    [W,"width of the window in pixels",String(WINW)],[H,"height of the window in pixels",String(WINH)],[h2,"brings the depth from −1 … 1 to 0 … 1 (glDepthRange, left at its default)","0.500"]]};
}
/* the entries as shown now: a letter where the number is the one the letters give, the number where the reader has changed it (in the matrix itself the letters stay and the small number changes) */
function algNow(){
  const jj=panelState.jj,ed=panelState.edit,M=panelState.M,L=letters(jj),code=withCode(()=>matOf[ed]()),own=M.map((v,i)=>Math.abs(v-code[i])>1e-9);
  const m=M.map((v,i)=>own[i]?num(v):L.m[i]),w=Math.abs(panelState.vin[3]-1)<1e-9,x=[0,1,2,3].map(c=>c<3?symb(IN[jj][c]):w?"1":symb(jj===4?"w":OUT[jj-1][3]));
  const prod=(r,c)=>{const e=m[r*4+c],k=x[c];if(e==="0"||(own[r*4+c]&&M[r*4+c]===0))return "0";if(k==="1")return e;if(e==="1")return k;if(e==="−1")return "−"+k;
    return (/\/2$|·<i>P<\/i>$/.test(e)?`(${e})`:e)+"·"+k;};
  const row=r=>{let h="";for(let c=0;c<4;c++){const p=prod(r,c);if(p==="0")continue;h+=!h?p:p[0]==="−"?` − ${p.slice(1)}`:` + ${p}`;}return h||"0";};
  return {L,m,own,x,prod,row,out:[0,1,2,3].map(r=>jj===4&&r===3?"1":symb(OUT[jj][r]))};
}
/* where a letter stands in the code of the chosen day: [excerpt, highlighted lines]. θ, N and the ½ of the depth have no line of their own in it */
function codeOf(jj,l){
  const z=P.zb,cam=(a,b)=>z?["jr_camera",b]:["camera366",a],pic=(a,b)=>z?["jr_pushbitmap",b]:["jr366_pushbitmap",a];
  if(l==="φ")return cam("4,7","4,10");if(l==="α")return cam("3,7","3,10");
  if(jj===1)return {U:pic("15,20","4,11,16"),V:pic("16,21","5,12,17-18"),O:pic("13","1"),s:[z?"jr_dim":"jr366_dim","8"]}[l];
  if(jj===2)return {X:cam("7,9","10,12"),Y:cam("7,10","10,13"),Z:cam("7,11","10,14"),P:cam("8,12","11,15"),r:cam("5,8","5,11")}[l];
  if(jj===3&&P.ortho)return {k:["jr_orthographic","4,16"],b:["jr_orthographic","5,17"],d:["jr_orthographic","11,18"],e:["jr_orthographic","12,18"],n:["jr_orthographic","7,11-12"],f:["jr_orthographic","8,11-12"]}[l];
  if(jj===3){const h=(z?{a:"4,18",b:"5,19",c:"6,18-19",d:"12,20",e:"13,20",n:"8,12-13",f:"9,12-13"}:{a:"4,23",b:"5,24",c:"6,23-24",d:"13,25",e:"14,25",n:"8,13-14",f:"9,13-14"})[l];return h&&[z?"jr_perspective":"persp366",h];}
  return {W:z?["jr_viewport1","1,5"]:["jr366_viewport","3,9,13"],H:z?["jr_viewport1","2,5"]:["jr366_viewport","4,9,13"]}[l];
}
const codeLetter=(jj,h)=>h.replace(/<i>(.)<\/i>/g,(m,l)=>{const c=codeOf(jj,l);return c?`<span class="cref lt" tabindex="0" data-snip="${c[0]}" data-hl="${c[1]}" aria-label="${l}: show the code">${l}</span>`:m;});
/* the four rows as equations; shown while no row is hovered */
function algRows(){const A=algNow();return `<div class="aeq"><span class="jn">the product, row by row:</span>${[0,1,2,3].map(r=>`<div>${A.out[r]==="1"?"":A.out[r]+" = "}${A.row(r)}</div>`).join("")}</div>`;}
/* the letters with their meaning and value, below them the divide */
function algLegend(N){
  const A=algNow(),jj=panelState.jj;
  let h=`<div class="jn">Hover a dotted letter for its code.</div><div class="leg">${A.L.leg.map(([l,t,v,f])=>`<b>${codeLetter(jj,l)}</b><span class="t">${t}</span><span class="v">${v}</span>${f?`<span class="fx">= ${f}</span>`:""}`).join("")}</div>`;
  if(jj===3){
    const den=A.row(3),q=r=>den==="1"?A.row(r):frac(A.row(r),den),lift=P.zb&&!!N.bi.b;
    h+=`<div class="adiv"><span class="jn">after the divide by ${symb("w_c")}${den==="1"?" = 1":""}:</span><div>${it("x")}/${it("w")} = ${q(0)}</div><div>${it("y")}/${it("w")} = ${q(1)}</div><div>${it("z")}/${it("w")} = ${lift?frac(it("z","lifted"),it("w","lifted")):q(2)}</div></div>`;
    h+=`<div class="jn">${lift?`ModifiedZ = (${symb("w_c")} ÷ ${it("w","lifted")})·${it("z","lifted")}, so the divide by ${symb("w_c")} leaves the depth of the corner lifted by ZBias.`
      :OV.F||Math.abs(panelState.vin[3]-1)>1e-9?"":`${symb("z_camera")} = −${it("n")} gives −1, the near face of the cube; ${symb("z_camera")} = −${it("f")} gives 1, the far face.`}</div>`;
  }
  if(jj===4&&!OV.V)h+=`<div class="adiv"><div>${symb("x_w")} = (${symb("x/w")} + 1)·${it("W")}/2</div><div>${symb("y_w")} = (${symb("y/w")} + 1)·${it("H")}/2</div><div>depth = (${symb("z/w")} + 1)/2</div></div>`;
  return h;
}
function put(el,h){if(el.dataset.h!==h||!el.firstChild){el.dataset.h=h;el.innerHTML=h;wireRefs(el);}}
function wireRefs(box){box.querySelectorAll(".cref[data-snip]").forEach(el=>{
  el.addEventListener("mouseenter",()=>{clearTimeout(cTimer);cTimer=setTimeout(()=>showCode(el),70);});
  el.addEventListener("click",()=>{cPinned=true;showCode(el);});});}
/* a letter with its current value in small type under it; 0, 1 and −1 are their own value */
const isNum=h=>/^−?\d/.test(h), withVal=(h,v)=>`<em>${h}</em>`+(isNum(h)?"":`<small>${num(v)}</small>`);
const outCell=(A,i)=>withVal(A.out[i],panelState.vout[i]);
function drawLetters(){                                                    // the layer of letters over the number fields; the field being typed in keeps its number
  const A=algNow(),f=document.activeElement;
  [...$("alg").children].forEach((e,i)=>{const t=f&&f.matches("#j_mm input")&&+f.dataset.i===i?"":isNum(A.L.m[i])?A.m[i]:A.L.m[i];put(e,t?withVal(t,panelState.M[i]):" ");e.className=!A.own[i]?(t==="0"?"nul":""):isNum(A.L.m[i])?"own":"chg";});
  [...$("vin").children].forEach((e,i)=>{e.innerHTML=withVal(A.x[i],panelState.vin[i]);});
  [...$("vout").children].forEach((e,i)=>{if(rowAnim&&i===hoverRow)return;e.innerHTML=outCell(A,i);});
}
function setAlg(on){ALG=on;HOST.classList.toggle("alg",on);algB.forEach((b,i)=>b.classList.toggle("on",(i===1)===on));const r=hoverRow;stopRow();$("calc").innerHTML="";delete $("rd").dataset.h;panel();if(r>=0)startRow(r);}

let curJ=-1,hotKey="",builtKey=null;
const PREV={};
/* a value that just changed lights up and fades, in the matrix and in both vectors */
function flash(el){if(el&&el._fl)el._fl.cancel();if(el&&el.animate)el._fl=el.animate([{background:"color-mix(in srgb, var(--accent) 60%, transparent)"},{background:"transparent"}],{duration:1300,easing:"ease-out"});}
function panel(){
  const j=Math.min(5,Math.max(1,Math.ceil(tNow-1e-9))),st=Math.round(tNow);
  const sh=Math.min(5,Math.max(0,Math.round(tNow)));
  const S=(sh===3&&P.ortho)?STEP3O:STEP[sh];
  $("sh").textContent=`${sh} · ${S.h}`;$("sw").textContent=whyOf(sh)+(sh===0?" The vector below is one corner of the card in the card's own coordinates, (x, y, z, 1). Next to it is the matrix of the first step, model → world. The game builds the corners straight from a base point and two axes; the matrix writes such arithmetic as one product (the next stage explains its columns).":"");
  const jj=Math.min(5,Math.max(1,sh===0?1:sh));       // the step shown is the one that ends at the nearest stage
  const N=numbers();let M,vin,vout,nin,nout,edit=null,extra="";
  if(jj===1){M=N.m1;vin=N.p0;vout=N.p1;nin="model (x, y, z, 1)";nout="world";edit="M1";}
  else if(jj===2){M=N.C;vin=N.p1;vout=N.p2;nin="world";nout="camera";edit="C";}
  else if(jj===3){M=N.F;vin=N.p2;vout=N.p3;nin="camera";nout="clip (before ÷w)";edit="F";}
  else if(jj===4){M=N.Vp;vin=N.p3n;vout=[N.p4[0],N.p4[1],N.p4[2],1];nin="cube (x/w, y/w, z/w, 1)";nout="window px, depth";edit="V";}
  else {M=null;}
  $("calc").classList.toggle("off",jj===5);
  if(!ALG&&!rowAnim&&jj<5&&!$("calc").firstChild)$("calc").innerHTML=`<span>Hover a row of the matrix: it is multiplied out here, entry by entry.</span>`;
  const eq=$("eq");eq.classList.toggle("eqtext",jj===5);if(jj===5)eq.classList.remove("hascols");
  if(jj===5){hoverI=-1;eq.innerHTML=`<div class="small">Each covered pixel gets its colour from the card's picture. The pixel's depth <b>${fmt(N.p4[2])}</b> is compared with what the depth buffer already holds there; the picture keeps x_w = <b>${fmt(N.p4[0])}</b> and y_w = <b>${fmt(N.p4[1])}</b> (pixels).</div>`;
    $("rd").innerHTML="";builtKey=null;}
  else{
    const key=jj+":"+edit;
    if(builtKey!==key){
      stopRow();buildPanel();builtKey=key;PREV.M=null;if(!grab)hoverI=-1;
      let h=`<div class="mat" id="j_mm">`;for(let i=0;i<16;i++)h+=locked(edit,i)?`<span data-i="${i}" data-row="${i>>2}"></span>`:`<input type="text" autocomplete="off" spellcheck="false" aria-label="row ${(i>>2)+1}, column ${i%4+1}" data-i="${i}" data-row="${i>>2}">`;h+=`</div><div class="malg" id="j_alg" aria-hidden="true">${"<span></span>".repeat(16)}</div><div class="jscr" id="j_scr"><i></i><i></i></div>`;
      $("mwrap").innerHTML=`<div class="mcols" id="j_mcols"></div>`+h;
      $("vin").innerHTML=[0,1,2,3].map(i=>`<span data-r="${i}"></span>`).join("");$("vout").innerHTML=[0,1,2,3].map(i=>`<span data-r="${i}"></span>`).join("");
    }
    setCode(jj);$("nmt").textContent=["","model → world matrix","world → camera matrix","projection matrix","viewport matrix"][jj];$("undo").style.visibility=OV[edit]?"visible":"hidden";$("nin").textContent=nin;$("nout").textContent=nout;
    const ms=M.map(fmt),is=vin.map(fmt),os=vout.map(fmt),same=PREV.jj===jj&&PREV.M;
    [...document.querySelectorAll("#j_mm input,#j_mm span")].forEach((el,i)=>{
      if(el.tagName==="INPUT"){if(document.activeElement!==el)el.value=ms[i];el.classList.toggle("edited",!!OV[edit]&&EDS[edit].has(i));}else el.textContent=ms[i];
      if(same&&PREV.M[i]!==ms[i])flash(el);});
    [...$("vin").children].forEach((e,i)=>{e.textContent=is[i];if(same&&PREV.i[i]!==is[i])flash(e);});
    [...$("vout").children].forEach((e,i)=>{if(rowAnim&&i===hoverRow)return;e.textContent=os[i];if(same&&PREV.o[i]!==os[i])flash(e);});
    PREV.jj=jj;PREV.M=ms;PREV.i=is;PREV.o=os;
    panelState.M=M;panelState.vin=vin;panelState.vout=vout;panelState.jj=jj;panelState.edit=edit;
    if(ALG){drawLetters();put($("rd"),algLegend(N));if(!rowAnim)put($("calc"),algRows());}
    else if(rowAnim){}
    else if(jj===3){const w=N.p3[3];const bi=N.bi,zs=bi.b?`<span class="jn">the shader replaces z (ZBias = ${fmt(bi.b)}, half the card's height):</span><br>lifted corner: z = ${fmt(bi.lz)}, w = ${fmt(bi.lw)}<br>ModifiedZ = (${fmt(w)} ÷ ${fmt(bi.lw)}) · ${fmt(bi.lz)} = <b>${fmt(bi.mz)}</b> instead of ${fmt(N.p3[2])}<br>gl_Position = (${fmt(N.p3[0])}, ${fmt(N.p3[1])}, ${fmt(bi.mz)}, ${fmt(w)})<br>`:(P.zb?`<span class="jn">ZBias is 0 for this corner: z stays ${fmt(N.p3[2])}.</span><br>`:`<span class="jn">There is no z bias on day 366: z stays ${fmt(N.p3[2])}.</span><br>`);
      $("rd").innerHTML=zs+`<span class="jn">divide by w = ${fmt(w)}:</span> (${fmt(N.p3s[0]/w)}, ${fmt(N.p3s[1]/w)}, ${fmt(N.p3s[2]/w)})<br><span class="jn">${inCube(N)?"inside the cube: drawn":"outside the cube: clipped"}</span>`;}
    else if(jj===4&&OV.V){const cb=N.p3n,V=N.Vp;$("rd").innerHTML=`<span class="jn">worked out for the followed corner:</span><br>x_w = ${fmt(V[0])} × ${fmt(cb[0])} + ${fmt(V[3])} = <b>${fmt(N.p4[0])}</b> px from the left<br>y_w = ${fmt(V[5])} × ${fmt(cb[1])} + ${fmt(V[7])} = <b>${fmt(N.p4[1])}</b> px from the bottom<br>depth = ${fmt(V[10])} × ${fmt(cb[2])} + ${fmt(V[11])} = <b>${fmt(N.p4[2])}</b>`;}
    else if(jj===4){const cb=N.p3n;panelState.rd=`<span class="jn">worked out for the followed corner:</span><br>x_w = (${fmt(cb[0])} + 1) ÷ 2 × 1280 = <b>${fmt(N.p4[0])}</b> px from the left<br>y_w = (${fmt(cb[1])} + 1) ÷ 2 × 720 = <b>${fmt(N.p4[1])}</b> px from the bottom<br>depth = (${fmt(cb[2])} + 1) ÷ 2 = <b>${fmt(N.p4[2])}</b><br><span class="jn">depth is not a place on the screen: it is the number stored in the depth buffer (0 = near plane, 1 = far plane). Hover a row for more.</span>`;$("rd").innerHTML=panelState.rd;}
    else $("rd").innerHTML=`<span class="jn">Hover a row of the matrix.</span>`;
  }
  $("amode").style.visibility=jj===5?"hidden":"visible";
  curJ=jj;
  path(sh);$("ent").classList.toggle("off",jj===5);if(jj<5)tellEntry();
  if(rowAnim&&rowAnim.t===0&&jj<5)drawRow(hoverRow,10,true);              // the row stands still while and after an entry is changed: keep its sum up to date
  $("cap").innerHTML=`<b>${S.h}.</b> ${HINT[sh]}`;
  [...document.querySelectorAll("#j_stagebar button[data-s]")].forEach(b=>b.classList.toggle("on",+b.dataset.s===sh));
}
const panelState={};
/* names from the code, under the plain captions; hover for the code of the chosen day: [excerpt, highlighted lines, label] */
const CODE={
 366:{1:{mat:[["jr366_pushbitmap","13,20-21","PushBitmap"],["jr366_corners","1-3,18-21","corners"]]},
  2:{mat:[["camtrans366","6-7","CameraTransform"]]},
  3:{mat:[["persp366","4-6,8-9,13-14,23-26","PerspectiveProjection"],["setcam366","18-19,28","SetCameraTransform"],["loadproj366","2-3","glLoadMatrixf"]]},
  4:{mat:[["jr366_viewport","9,13","glViewport"]]}},
 375:{1:{mat:[["jr_pushbitmap","2,28-31","PushBitmap"]]},
  2:{mat:[["jr_cameratransform","8-11","CameraTransform"]]},
  3:{mat:[["jr_perspective","4-6,8-9,12-13,18-21","PerspectiveProjection"],["jr_setcamera","22-24","SetCameraTransform"]],out:[["jr_shader","24-25,27,29","gl_Position"]]},
  4:{mat:[["jr_viewport1","","glViewport"],["jr_viewport2","","glViewport"]]}},
};
const ORTHO=["jr_orthographic","","OrthographicProjection"];
function setCode(jj){
  /* keep the labels while nothing about them changes: an open code box draws its line to the label it came from */
  const key=jj+":"+P.zb+":"+P.ortho;if($("mcols").dataset.key===key)return;$("mcols").dataset.key=key;
  const c=CODE[P.zb?375:366][jj]||{};
  const mk=arr=>(arr||[]).map(a=>{const [k,hl,t]=(P.ortho&&a[2]==="PerspectiveProjection")?ORTHO:a;
    return `<span class="cn cref" tabindex="0" data-snip="${k}"${hl?` data-hl="${hl}"`:""}>${t}</span>`;}).join("");
  $("cmat").innerHTML=(jj===1?`<span class="cpre">the game has no such matrix; it builds this on the CPU in</span>`:"")+mk(c.mat);
  $("eq").classList.toggle("hascols",jj===1);
  const colL=(t,h,tip,h366)=>`<span class="cn cref" tabindex="0" data-snip="${P.zb?"jr_pushbitmap":"jr366_pushbitmap"}" data-hl="${P.zb?h:h366}" title="${tip}">${t}</span>`;
  $("mcols").innerHTML=jj===1?colL("x axis","4,16,30-31","Where the card's x direction ends up in the world, as a unit step. In the game this is XAxis, but XAxis already includes the width: XAxis = width × this column.","15,20")
    +`<span title="y runs through the card from front to back and every corner has y = 0, so this column changes nothing">flat</span>`
    +colL("up axis","5,17-18,29,31","Where the card's z direction ends up in the world. It comes from the camera’s up axis. In the game this is YAxis, which already includes the height: YAxis = height × this column.","16,21")
    +colL("origin","1,28-31","Where the card's origin (bottom centre) ends up in the world. The game's base point is the bottom-left corner: origin − XAxis ÷ 2.","13"):"";$("cin").innerHTML=mk(c.in);$("cout").innerHTML=mk(c.out);
  wireRefs($("eq"));
}

/* ---- changing an entry: drag it left or right, type it, or use the arrow keys ---- */
const matOf={M1,C:Cm,F:Fm,V:Vp};
/* the window step only scales and shifts each axis (glViewport, glDepthRange): six numbers, the rest is fixed */
const VFREE=[0,3,5,7,10,11];
const locked=(edit,i)=>edit==="V"&&!VFREE.includes(i);
const unit=(edit,i)=>edit==="V"?(i<8?1:.005):i%4===3&&i<12?.02:.01;       // change per pixel dragged
function setEntry(edit,i,v){
  if(edit==="V"&&(i===0||i===5))v=Math.max(0,v);                           // glViewport takes no negative width or height
  const code=withCode(()=>matOf[edit]()),M=matOf[edit]().slice();
  M[i]=v;if(Math.abs(v-code[i])<1e-9){M[i]=code[i];EDS[edit].delete(i);}else EDS[edit].add(i);
  OV[edit]=EDS[edit].size?M:null;
  if(rowAnim&&rowAnim.t&&i>>2===hoverRow){clearTimeout(rowAnim.t);rowAnim.t=0;}
  worldChanged();panel();
}
let grab=null,hoverI=-1;
function markEntry(el){                                                     // the frame with the two arrows, around the entry under the pointer
  const s=$("scr");if(!s)return;
  if(!el||el.tagName!=="INPUT"){s.classList.remove("on");return;}
  s.style.cssText=`left:${el.offsetLeft}px;top:${el.offsetTop}px;width:${el.offsetWidth}px;height:${el.offsetHeight}px`;s.classList.add("on");
}
$("side").addEventListener("pointerdown",e=>{
  const el=e.target.closest("#j_mm input");if(!el||e.button||document.activeElement===el)return;
  const edit=panelState.edit,i=+el.dataset.i;
  if(document.activeElement&&document.activeElement.matches("#j_mm input"))document.activeElement.blur();
  grab={el,edit,i,x:e.clientX,from:matOf[edit]()[i],code:withCode(()=>matOf[edit]())[i],on:false,id:e.pointerId};
  hoverI=i;markEntry(el);tellEntry();
  try{el.setPointerCapture(e.pointerId);}catch(_){}
});
/* the field gets the keyboard on release, and only if the pointer did not move: otherwise a drag would select text */
$("side").addEventListener("mousedown",e=>{const el=e.target.closest("#j_mm input");if(el&&document.activeElement!==el)e.preventDefault();});
$("side").addEventListener("pointermove",e=>{
  if(!grab||e.pointerId!==grab.id)return;const dx=e.clientX-grab.x;
  if(!grab.on){
    if(Math.abs(dx)<3)return;
    grab.on=true;grab.x=e.clientX;grab.fine=e.shiftKey;$("scr").classList.add("grab");
    token++;playing=false;playB.textContent="▶ Play the journey";
    stopRow();hoverRow=grab.i>>2;rowAnim={t:0};markRow(hoverRow);
    if(tNow<.5)goTo(1,700);                                                // the model stage shows the card before this matrix: go where its effect can be seen
    return;
  }
  if(e.shiftKey!==grab.fine){grab.fine=e.shiftKey;grab.from=matOf[grab.edit]()[grab.i];grab.x=e.clientX;return;}
  const u=unit(grab.edit,grab.i)*(grab.fine?.1:1);let v=Math.round((grab.from+dx*u)/u)*u;
  if(!grab.fine&&Math.abs(v-grab.code)<3.5*u)v=grab.code;                  // it catches at the starting value, so the way back is easy to find
  setEntry(grab.edit,grab.i,v);
});
function release(e){
  if(!grab||e.pointerId!==grab.id)return;const g=grab;grab=null;$("scr").classList.remove("grab");
  if(!g.on&&e.type==="pointerup"){g.el.focus();g.el.select();return;}
  if(e.pointerType==="mouse"){const r=$("side").getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)leaveSide();}
}
$("side").addEventListener("pointerup",release);$("side").addEventListener("pointercancel",release);
$("side").addEventListener("input",e=>{
  const el=e.target.closest("#j_mm input");if(!el||!panelState.edit)return;const v=parseFloat(el.value.replace(",",".").replace("−","-"));if(isFinite(v))setEntry(panelState.edit,+el.dataset.i,v);
});
$("side").addEventListener("keydown",e=>{
  const el=e.target.closest("#j_mm input");if(!el)return;
  if(e.key==="Enter"||e.key==="Escape"){el.blur();return;}
  if(e.key!=="ArrowUp"&&e.key!=="ArrowDown")return;e.preventDefault();
  const i=+el.dataset.i,ed=panelState.edit;setEntry(ed,i,matOf[ed]()[i]+(e.key==="ArrowUp"?1:-1)*unit(ed,i)*(e.shiftKey?.1:1));el.value=fmt(matOf[ed]()[i]);
});
$("side").addEventListener("focusin",e=>{const el=e.target.closest("#j_mm input");if(el){hoverI=+el.dataset.i;markEntry(el);tellEntry();if(ALG)drawLetters();}});
$("side").addEventListener("focusout",e=>{if(e.target.closest("#j_mm input"))panel();});
$("side").addEventListener("click",e=>{if(e.target.id!=="j_undo")return;const k=panelState.edit;OV[k]=null;EDS[k].clear();worldChanged();panel();});

/* ---- what one entry does: first the plain arithmetic, then what that means at this stage ---- */
const IN=[null,["x","y","z"],["x_world","y_world","z_world"],["x_camera","y_camera","z_camera"],["x/w","y/w","z/w"]];
const OUT=[null,["x_world","y_world","z_world","w_world"],["x_camera","y_camera","z_camera","w_camera"],["x_c","y_c","z_c","w_c"],["x_w","y_w","depth","1"]];
function meaning(jj,r,c){
  const at=r*4+c,ud=(up,down)=>`Raise it and ${up}; lower it and ${down}.`;
  if(jj===1){
    if(c===1)return "Every corner has y = 0, because the card is flat, so this entry changes nothing.";
    return {0:"The card’s x axis along the world’s x: its width. "+ud("the card gets wider","it gets narrower, below 0 mirrored"),
      4:"The card’s x axis along the world’s y. "+ud("its right side swings away from the viewer","its left side swings away instead"),
      8:"The card’s x axis along the world’s z. "+ud("its right side goes up and its left side down","it is the other way round"),
      2:"The card’s up axis along the world’s x: a slant. The bottom corners stay. "+ud("the top moves right","the top moves left"),
      6:"The card’s up axis along the world’s y: how far the card leans back. "+ud("its top moves away from the viewer","its top comes nearer"),
      10:"The card’s up axis along the world’s z: how high its top is. "+ud("the top goes up","it goes down, below 0 under the ground"),
      3:"Where the card stands, left to right. "+ud("the whole card moves right","it moves left"),
      7:"How far away the card stands. "+ud("the whole card moves away from the viewer","it comes nearer"),
      11:"How high the card stands. "+ud("the whole card leaves the ground","it sinks into the ground"),
      12:"w is then no longer 1 and differs between left and right; the divide by w turns that into size. "+ud("the right side comes out smaller than the left","it comes out larger"),
      14:"w is then no longer 1 for the top corners; the divide by w turns that into size. "+ud("the top comes out smaller","it comes out larger"),
      15:"w is this number for every corner; the divide by w scales the card, measured from the world’s origin. "+ud("the card gets smaller","it gets larger")}[at];
  }
  if(jj===2){
    const to=["right","up","toward the camera"][r],back=["left","down","away from it"][r];
    if(r===3)return P.ortho?(c===3?"w is this number for every point, and x, y and z are divided by it. "+ud("the whole picture gets smaller","it gets larger")
        :`w then depends on ${IN[2][c]}. `+ud(`points with a larger ${IN[2][c]} come out smaller`,"they come out larger"))
      :"The projection multiplies this w only by its entry e, for the depth. Either way the place on the screen stays the same and only the depth changes.";
    if(c===3)return ud(`the whole world moves ${to}, as if the camera moved ${["left","down","forward"][r]}`,`it moves ${back}, as if the camera moved ${["right","up","back"][r]}`);
    return `Row ${r+1} is the camera’s ${"XYZ"[r]} axis; this is its ${"xyz"[c]} part. `+ud(`points move ${to} in proportion to their ${IN[2][c]}`,`they move ${back}`)+" Alone it slants or stretches the view: turning the camera changes all nine entries together.";
  }
  if(jj===3){
    const o=P.ortho,to=["right","up"][r],back=["left","down"][r];
    if(r<2){
      if(c===r)return (o?`The size of the picture ${r?"up and down":"sideways"}. `:r?"The focal length c times the aspect ratio b. ":"The focal length c. ")+ud(`the picture is stretched ${r?"up and down":"sideways"}`,"it is squeezed, below 0 mirrored")+(o?"":` A real zoom changes ${r?"x":"y"} by the same factor.`);
      if(c<2)return "A slant. "+(r?ud("points move up the farther right they are","they move down"):ud("points move right the higher they are","they move left"));
      if(c===2)return o?"A slant along the depth, called an oblique projection. "+ud(`points move ${back} the farther away they are`,`they move ${to}`):"After the divide by w = −z this is the same shift at every distance. "+ud(`the whole picture moves ${back}`,`it moves ${to}`);
      return o?ud(`the whole picture moves ${to}`,`it moves ${back}`):"After the divide by w this shift is large for near points and small for far ones. "+ud(`the picture moves ${to}, as if the camera moved ${back}`,`it moves ${back}, as if the camera moved ${to}`);
    }
    if(r===2){
      if(c<2)return "Makes the depth depend on the place in the picture, which itself stays the same. "+ud(`the depth grows toward the ${c?"top":"right"}`,`it grows toward the ${c?"bottom":"left"}`);
      return `Called ${c===2?"d":"e"} in the code; d and e together put the near plane at −1 and the far plane at 1. `+(c===2?ud("every depth moves toward the near plane","it moves toward the far plane"):ud("every depth moves toward the far plane","it moves toward the near plane"))+" The place on the screen stays the same; what leaves −1 to 1 is cut off.";
    }
    if(c<2)return `w then differs from ${c?"bottom to top":"left to right"}, as if the camera were ${c?"tilted":"turned"}. `+ud(`the picture narrows toward the ${c?"top":"right"}`,`it narrows toward the ${c?"bottom":"left"}`);
    if(c===2)return o?"At 0 the distance does not count: that is the orthographic projection. "+ud("far things come out larger","they come out smaller, as in perspective")
      :"This entry makes the perspective: w is the distance in front of the camera. "+ud("w shrinks and everything gets larger, until at 0 there is nothing to divide by","w grows and everything gets smaller");
    return o?"w is this number for every point, and x, y and z are divided by it. "+ud("the whole picture gets smaller","it gets larger"):"Added to every w. "+ud("the picture gets smaller and the distance counts less, a flatter perspective","it gets larger and the distance counts more");
  }
  if(locked("V",at))return "Fixed. glViewport and glDepthRange only scale and shift each axis; they have no number for this entry.";
  return {0:"Half the width of the area drawn to, in pixels. "+ud("the picture gets wider","it gets narrower"),3:"Where the middle of the picture lies, in pixels from the left. "+ud("the picture moves right","it moves left"),
    5:"Half the height of the area drawn to, in pixels. "+ud("the picture gets taller","it gets flatter"),7:"Where the middle of the picture lies, in pixels from the bottom. "+ud("the picture moves up","it moves down"),
    10:"Half the range of depths. glDepthRange sets it; by default the depths go from 0 to 1. "+ud("the depths lie farther apart","they lie closer together")+" The picture stays the same.",
    11:"The depth in the middle of the cube. "+ud("every depth gets larger, that is farther","it gets smaller, that is nearer")+" The picture stays the same."}[at];
}
function tellEntry(){
  const box=$("ent"),jj=panelState.jj,i=hoverI;if(!box||!panelState.M)return;
  let h=`<span class="jn"><b class="arr">↔</b> Drag ${ALG?"an entry":"a number"} left or right to change it, or click it to type. Shift makes the steps smaller.${ALG?" The small numbers are the current values; a changed one is coloured.":""}</span>`;
  if(i>=0&&jj<5){
    const r=i>>2,c=i&3,M=panelState.M,v=fmt(M[i]),ed=panelState.edit,was=fmt(withCode(()=>matOf[ed]())[i]);
    h=`<b>Row ${r+1}, column ${c+1}</b> <span class="jn">${r===3&&jj===4?"":c<3?`${v} × ${IN[jj][c]} goes into ${OUT[jj][r]}`:`${v} is added to ${OUT[jj][r]}`}</span>${was!==v?` <span class="was">was ${was}</span>`:""}<br>${meaning(jj,r,c)||""}`;
    if(ALG){const L=letters(jj),own=was!==v,f=L.m[i],k=[f,L.x[i],minus(was)].filter((q,n)=>q&&(n===0||q!==f)).join(" = ");
      h=`<b>Row ${r+1}, column ${c+1}</b> <span class="alf">${own?`<span class="was">${minus(v)}</span> instead of ${k}`:k}</span><br>${meaning(jj,r,c)||""}`;}
    if(c<3&&!(jj===1&&c===1)&&!locked(ed,i)&&Math.abs(panelState.vin[c])<5e-4)h+=` <span class="jn">For the followed corner ${IN[jj][c]} is 0, so this corner does not move${jj===1&&c===2?"; follow a top corner to see its numbers change":""}.</span>`;
  }
  if(box.dataset.h!==h){box.dataset.h=h;box.innerHTML=h;}
}
/* Hover a row of the matrix: the row is read entry by entry, each entry is paired with the matching entry of the
   vector on its right, the products are added up, and the sum is written into the vector after the equals sign. */
let rowAnim=null,hoverRow=-1;
let REDUCED=matchMedia("(prefers-reduced-motion:reduce)").matches;
function stopRow(){
  if(rowAnim){clearTimeout(rowAnim.t);rowAnim=null;}
  hoverRow=-1;if($("calc"))$("calc").textContent="";$("rd").style.minHeight="";
  document.querySelectorAll("#j_side .hot,#j_side .rdc,#j_side .wrc,#j_side .part").forEach(x=>x.classList.remove("hot","rdc","wrc","part"));
  if(panelState.vout&&$("vout")){const A=ALG&&algNow();[...$("vout").children].forEach((e,i)=>{if(A)e.innerHTML=outCell(A,i);else e.textContent=fmt(panelState.vout[i]);});}
}
function markRow(row){document.querySelectorAll(`#j_mm [data-row="${row}"]`).forEach(x=>x.classList.add("hot"));$("vout").children[row].classList.add("hot");}
/* states: 0 nothing; for each entry j: 1+2j = both operands read and the × flashes, 2+2j = the product written
   (and the + beside it, from the second row on); 9 = the four products read and the + signs flash;
   10 = the sum written underneath and, at the same moment, into the vector (held). live: an entry is being dragged,
   so the finished sum is shown at once, without flashes, and the dragged entry's own product is marked */
const LAST=10,MS=[500,650,650,650,650,650,650,650,650,750,2800];
function drawRow(row,s,live){
  const M=panelState.M,vin=panelState.vin,vout=panelState.vout;if(!M||row<0||!$("vout"))return;
  document.querySelectorAll("#j_side .rdc").forEach(x=>x.classList.remove("rdc"));
  const cur=live?hoverI&3:s>=1&&s<=8&&s%2===1?(s-1)/2:-1;           // entry being read in the matrix and the vector
  if(cur>=0){if(!live)document.querySelector(`#j_mm [data-i="${row*4+cur}"]`).classList.add("rdc");$("vin").children[cur].classList.add("rdc");}
  const prod=[0,1,2,3].map(j=>M[row*4+j]*vin[j]),total=vout[row];
  const out=$("vout").children[row];                  // keeps its dot until the sum is written into it
  out.classList.toggle("part",s<LAST);out.classList.toggle("wrc",s===LAST);
  const A=ALG&&algNow();
  if(A&&s>=LAST)out.innerHTML=outCell(A,row);else out.textContent=s<LAST?"·":fmt(total);
  if(s===LAST&&!live)flash(out);
  const nm=((NAMES[panelState.jj]||[])[row]||"").split(" ")[0],fl=live?"":" fl";
  let h=`<span class="jn">row ${row+1} of the matrix, read entry by entry against the vector:</span><div class="dot">`;
  for(let j=0;j<4;j++){
    const reading=live?j===cur:s===1+2*j,writing=!live&&s===2+2*j,shown=s>=2+2*j;
    const w=s<1+2*j?" wait":"";                      // rows not reached yet are dimmed
    h+=`<span class="${reading?"rdc":""}${w}">${A?A.m[row*4+j]:fmt(M[row*4+j])}</span><span class="t op${reading?fl:""}${w}">×</span><span class="${reading?"rdc":""}${w}">${A?A.x[j]:fmt(vin[j])}</span><span class="t${w}">=</span>`
      +`<span class="${writing?"wrc fl":""}${s===9||(live&&reading)?" rdc":""}${shown?"":" ghost"}">${A?A.prod(row,j):fmt(prod[j])}</span>`
      +`<span class="t op${s===9&&j>0?" fl":""}${j>0&&shown?"":" ghost"}">+</span>`;
  }
  if(A){$("calc").innerHTML=h+`<i class="rule"></i></div><div class="asum${s>=10?"":" ghost"}">${A.out[row]==="1"?"":A.out[row]+" = "}${A.row(row)} <span class="jn">= ${num(total)} for this corner</span></div>`;delete $("calc").dataset.h;return;}
  h+=`<i class="rule"></i><span class="t lab">${nm} =</span><span class="${s===10?"wrc"+fl:""}${s>=10?"":" ghost"}">${fmt(total)}</span><span class="t ghost">+</span></div>`;
  $("calc").innerHTML=h;
  if(panelState.jj===4&&OV.V&&row<3)$("rd").innerHTML=`<span class="jn">${OUT[4][row]} = ${fmt(M[row*5])} × ${IN[4][row]} + ${fmt(M[row*4+3])}</span>`;
  else $("rd").innerHTML=`<span class="jn">${panelState.jj===3&&row===2&&!P.zb&&!P.ortho?"z becomes d·z + e; divided by w it gives the depth":((panelState.jj===3&&P.ortho?NOTE3O:NOTE[panelState.jj])||[])[row]||""}</span>`;
}
function startRow(row){
  const keepH=$("rd").style.minHeight||$("rd").offsetHeight+"px";     // the right-hand text must not shrink or grow while hovering
  stopRow();hoverRow=row;rowAnim={t:0};$("rd").style.minHeight=keepH;markRow(row);
  /* the step-by-step marking is the content, so it plays even with "reduce motion"; only the zoom and flash effects are switched off (CSS, flash()) */
  let s=0;
  const tick=()=>{ if(!rowAnim)return;drawRow(row,s);const wait=MS[s];s=s===LAST?0:s+1;rowAnim.t=setTimeout(tick,wait); };
  tick();
}
$("side").addEventListener("mouseover",e=>{
  if(grab)return;
  const c=e.target.closest("#j_mm [data-row]");if(!c||!panelState.M)return;
  hoverI=+c.dataset.i;markEntry(c);tellEntry();
  const row=+c.dataset.row;if(row===hoverRow)return;startRow(row);
});
function leaveSide(){if(grab)return;hoverI=-1;const f=document.activeElement;if(f&&f.matches("#j_mm input"))hoverI=+f.dataset.i;else markEntry(null);stopRow();panel();}
$("side").addEventListener("mouseleave",leaveSide);

/* ================= controls, stage bar, animation ================= */
const SL=[
 ["Card","myaw","turn<i class=\"gl\"> θ</i>",-180,180,1,"°",1],["Card","mscale","scale<i class=\"gl\"> s</i>",.4,2,.05,"×",1],["Card","mx","position x",-3,3,.1,"",1],["Card","my","position y",1,7,.1,"",1],
 ["Camera","pitch","tilt<i class=\"gl\"> α</i>",15,85,1,"°",2],["Camera","cyaw","turn<i class=\"gl\"> φ</i>",-40,40,1,"°",2],["Camera","dist","distance<i class=\"gl\"> r</i>",3,12,.1,"",2],
 ["Lens","focal","focal length c",.6,3,.05,"",3],["Lens","n","near n",.3,5,.1,"",3],["Lens","f","far f",6,60,1,"",3],
];
const groups={};
SL.forEach(([grp,key,label,min,max,step,unit,kind])=>{
  if(!groups[grp]){const d=document.createElement("div");d.className="grp";d.innerHTML=`<h3>${grp}</h3>`;$("ctl").appendChild(d);groups[grp]=d;}
  const l=document.createElement("label");l.innerHTML=`<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${P[key]}"><output></output>`;
  const i=l.querySelector("input"),o=l.querySelector("output"),show=()=>{o.textContent=(+P[key]).toFixed(step<1?2:0)+unit;};
  i.addEventListener("dragstart",e=>e.preventDefault());
  i.addEventListener("input",()=>{P[key]=+i.value;OV[kind===1?"M1":kind===2?"C":"F"]=null;EDS[kind===1?"M1":kind===2?"C":"F"].clear();show();worldChanged();panel();});
  show();groups[grp].appendChild(l);
});
const reset=document.createElement("button");reset.textContent="Reset";reset.style.cssText="margin-top:6px";
reset.onclick=()=>{Object.assign(P,P0);syncProj();OV.M1=OV.C=OV.F=OV.V=null;Object.values(EDS).forEach(s=>s.clear());document.querySelectorAll("#j_ctl input").forEach((el,k)=>{el.value=P[SL[k][1]];el.dispatchEvent(new Event("input"));});};
groups.Lens.appendChild(reset);
const casey=document.createElement("button");casey.textContent="Casey's near and far (0.1, 100)";casey.style.cssText="margin:6px 0 0 6px";
casey.onclick=()=>{P.n=.1;P.f=100;OV.F=null;EDS.F.clear();document.querySelectorAll("#j_ctl input").forEach((el,k)=>{const key=SL[k][1];if(key==="n"||key==="f"){el.value=P[key];}});worldChanged();panel();};
groups.Lens.appendChild(casey);
function worldChanged(){buildWorld();mark();}
const SBN=["Model","World","Camera","Clip → cube","Window","Screen"];
/* the branch: perspective or orthographic projection */
const projBtn=[["Perspective",false],["Orthographic",true]].map(([n,o])=>{const b=document.createElement("button");b.textContent=n;b.className="pj";
  b.onclick=()=>{P.ortho=o;OV.F=null;EDS.F.clear();syncProj();worldChanged();panel();};return b;});
const zbBtn=[["Day 366",false],["Day 375, with z bias",true]].map(([n,o])=>{const b=document.createElement("button");b.textContent=n;b.className="pj";b.onclick=()=>setDay(o);return b;});
function setDay(zb){P.zb=zb;syncProj();mark();panel();}
function syncProj(){zbBtn.forEach((b,i)=>b.classList.toggle("on",(i===1)===P.zb));projBtn.forEach((b,i)=>b.classList.toggle("on",(i===1)===P.ortho));}
SBN.forEach((n,i)=>{const b=document.createElement("button");b.textContent=`${i} ${n}`;b.dataset.s=i;b.onclick=()=>goTo(i,1100);$("stagebar").appendChild(b);});
const sp=document.createElement("span");sp.className="sp";$("stagebar").appendChild(sp);
const pl=document.createElement("span");pl.className="lbl";pl.textContent="Projection:";$("stagebar").appendChild(pl);projBtn.forEach(b=>$("stagebar").appendChild(b));{const zl=document.createElement("span");zl.className="lbl";zl.textContent="Code of:";$("stagebar").appendChild(zl);zbBtn.forEach(b=>$("stagebar").appendChild(b));}syncProj();
const playB=document.createElement("button");playB.className="primary";playB.textContent="▶ Play the journey";$("stagebar").appendChild(playB);
let playing=false,token=0;
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function setT(v){tNow=Math.min(5,Math.max(0,v));$("scrub").value=tNow;panel();mark();}
function goTo(target,dur){return new Promise(res=>{const my=++token,from=tNow,t0=performance.now(),u0={...user};playing=false;playB.textContent="▶ Play the journey";
  const tick=now=>{if(my!==token)return res(false);const u=Math.min(1,(now-t0)/dur),k=1-ease(u);user.az=u0.az*k;user.el=u0.el*k;user.zoom=1+(u0.zoom-1)*k;setT(from+(target-from)*ease(u));if(u<1)requestAnimationFrame(tick);else res(true);};requestAnimationFrame(tick);});}
playB.onclick=async()=>{
  if(playing){token++;playing=false;playB.textContent="▶ Play the journey";return;}
  playing=true;playB.textContent="❚❚ Pause";const my=++token;if(tNow>=4.99)setT(0);
  for(let s=Math.floor(tNow+1e-6)+1;s<=5&&playing&&my===token;s++){
    await new Promise(r=>{const from=tNow,t0=performance.now(),dur=1800;const tick=now=>{if(my!==token)return r();const u=Math.min(1,(now-t0)/dur);setT(from+(s-from)*ease(u));if(u<1)requestAnimationFrame(tick);else r();};requestAnimationFrame(tick);});
    if(my!==token)return;await new Promise(r=>setTimeout(r,900));
  }
  if(my===token){playing=false;playB.textContent="▶ Play the journey";}
};
$("scrub").addEventListener("input",e=>{token++;playing=false;playB.textContent="▶ Play the journey";setT(+e.target.value);});
/* corner picker */
["bottom left","bottom right","top right","top left"].forEach((n,i)=>{const b=document.createElement("button");b.textContent=n;b.onclick=()=>{sel=i;document.querySelectorAll("#j_pick button").forEach((x,k)=>x.classList.toggle("on",k===i));panel();mark();};if(i===0)b.className="on";$("pick").appendChild(b);});
/* the switch: the matrix in numbers or in letters */
const algB=["numbers","algebra"].map((n,i)=>{const b=document.createElement("button");b.type="button";b.textContent=n;b.onclick=()=>setAlg(i===1);if(!i)b.className="on";$("amode").appendChild(b);return b;});
/* the link in the day 375 text: show the projection step of the top left corner with that day's code */
document.querySelectorAll("[data-journey='375']").forEach(a=>a.addEventListener("click",()=>{document.querySelectorAll("#j_pick button")[3].click();setDay(true);goTo(3,900);}));
/* orbit */
let drag=null;
ov.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,az:user.az,el:user.el};ov.setPointerCapture(e.pointerId);});
ov.addEventListener("pointermove",e=>{if(!drag)return;user.az=drag.az-(e.clientX-drag.x)*.4;user.el=drag.el+(e.clientY-drag.y)*.3;mark();});
ov.addEventListener("pointerup",()=>drag=null);ov.addEventListener("pointercancel",()=>drag=null);
ov.addEventListener("dblclick",()=>{user.az=0;user.el=0;user.zoom=1;mark();});
ov.addEventListener("wheel",e=>{e.preventDefault();user.zoom=Math.min(2.5,Math.max(.4,user.zoom*Math.exp(e.deltaY*.001)));mark();},{passive:false});
window.addEventListener("resize",mark);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",mark);
new MutationObserver(mark).observe(document.documentElement,{attributes:true});

/* ================= start ================= */
(async()=>{
  const hc=await heroCanvas();HERO.h=1.8;HERO.w=HERO.h*hc.width/hc.height;
  gl.bindTexture(gl.TEXTURE_2D,heroTex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,hc);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  tex=true;initPicture();buildCard();buildWorld();buildPanel();panel();mark();requestAnimationFrame(loop);
})();
})();
