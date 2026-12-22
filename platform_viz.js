/* Diagrams for the platform-layer page. Every value shown is computed here from the
   day-end source; the movement and pixel arithmetic is that of the named day. */
(function(){
"use strict";
const el = (tag, cls, html) => { const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e; };
const hex = (v,n) => v.toString(16).toUpperCase().padStart(n,"0");
const group = v => String(v).replace(/\B(?=(\d{3})+$)/g, ",");
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

function frame(host, title, how){
  host.classList.add("viz","pf");
  host.append(el("div","vtitle", title), el("div","pf-how", how));
  const stage = el("div","vstage"); host.append(stage); return stage;
}
function slider(label, min, max, value, step){
  const wrap = el("label","pf-slider"), input = el("input"), out = el("output");
  Object.assign(input, {type:"range", min, max, step:step||1, value});
  wrap.append(el("span","",label), input, out);
  return {wrap, input, out};
}
/* Give the changing parts of a step-through diagram the height of their tallest step. */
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
function stepbar(host, count, show){
  const bar=el("div","vbar"), back=el("button","","‹ Back"), next=el("button","primary","Next ›"), pos=el("span","vpos");
  bar.append(back,next,pos); host.append(bar);
  let i=0;
  const draw=()=>{ show(i); pos.textContent=`step ${i+1} of ${count}`; back.disabled=i===0; next.disabled=i===count-1; };
  back.onclick=()=>{ if(i>0){i--;draw();} };
  next.onclick=()=>{ if(i<count-1){i++;draw();} };
  draw();
  return {get:()=>i, set:k=>{ i=k; draw(); }};
}

/* ======== 1. the back buffer: one pixel, its address and its bytes (day 5 layout) ======== */
function vizBuffer(host){
  const W=1280, H=720, PITCH=W*4, S=4;                  /* one canvas dot = 4×4 buffer pixels */
  const stage=frame(host, "One pixel of the 1280 × 720 back buffer", "Click or drag in the picture. Move the slider to run frames of the loop from days 4 and 5.");
  const fr=slider("frame", 0, 255, 0);
  const flip=el("label","pf-check"), box=el("input"); box.type="checkbox"; flip.append(box, el("span","","positive <code>biHeight</code> (bottom-up)"));
  const cv=el("canvas","pf-screen"); cv.width=W/S; cv.height=H/S;
  const reset=el("button","","↺ Reset"), act=el("div","vbar pf-act"), opts=el("div","pf-row"); reset.type="button"; act.append(reset); opts.append(flip, act);
  cv.setAttribute("aria-label","The gradient as it appears on screen. Click to choose a pixel.");
  const code=el("div","vcode"), out=el("div","pf-read"), note=el("div","vsay");
  const two=el("div","pf-two"), side=el("div","");
  side.append(code, out, note); two.append(cv, side); stage.append(fr.wrap, opts, two);
  const ctx=cv.getContext("2d"), img=ctx.createImageData(cv.width, cv.height);
  let px=300, py=100;                                   /* memory coordinates */
  function draw(){
    const n=+fr.input.value, xo=n, yo=2*n, up=box.checked;
    fr.out.textContent=n;
    reset.classList.toggle("changed", n!==0||up||px!==300||py!==100);
    for(let sy=0;sy<cv.height;sy++){
      const y = up ? H-1-sy*S : sy*S;                   /* which memory row lands on this screen row */
      for(let sx=0;sx<cv.width;sx++){
        const x=sx*S, k=(sy*cv.width+sx)*4;
        img.data[k]=0; img.data[k+1]=(y+yo)&255; img.data[k+2]=(x+xo)&255; img.data[k+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
    const mx=px/S, my=(up ? H-1-py : py)/S;
    ctx.fillStyle=getComputedStyle(cv).getPropertyValue("--accent"); ctx.fillRect(Math.floor(mx),Math.floor(my),1,1);   /* one dot of this canvas, the smallest mark it can hold */
    const blue=(px+xo)&255, green=(py+yo)&255, value=(green<<8)|blue, off=py*PITCH+px*4;
    code.textContent="uint8 Blue = (X + BlueOffset);\nuint8 Green = (Y + GreenOffset);\n*Pixel++ = ((Green << 8) | Blue);";
    out.innerHTML=
      `<div><span>pixel</span><b>X ${px}, Y ${py}</b><i>offsets ${xo}, ${yo}</i></div>`+
      `<div><span>address</span><b>Memory + ${group(off)}</b><i>${py} × ${group(PITCH)} + ${px} × 4</i></div>`+
      `<div><span>Blue</span><b>${blue}</b><i>(${px} + ${xo}) mod 256</i></div>`+
      `<div><span>Green</span><b>${green}</b><i>(${py} + ${yo}) mod 256</i></div>`+
      `<div><span>as a uint32</span><b>0x${hex(value,8)}</b><i>0xXXRRGGBB</i></div>`+
      `<div class="bytes"><span>in memory</span><b><s class="b">${hex(blue,2)}</s><s class="g">${hex(green,2)}</s><s class="r">00</s><s class="a">00</s></b><i>BB GG RR XX, lowest address first</i></div>`;
    note.innerHTML = up
      ? "Positive height: Windows takes the <b>first row in memory as the bottom row</b> of the picture. The same bytes appear upside down."
      : "Negative height: the first row in memory is the top row, so <code>Y</code> counts downwards on screen. This is what the code asks for.";
  }
  function pick(e){
    const r=cv.getBoundingClientRect();
    const x=Math.max(0,Math.min(W-1, Math.round((e.clientX-r.left)/r.width*W)));
    const sy=Math.max(0,Math.min(H-1, Math.round((e.clientY-r.top)/r.height*H)));
    px=x; py=box.checked ? H-1-sy : sy; draw();
  }
  cv.addEventListener("pointerdown", e=>{ cv.setPointerCapture(e.pointerId); pick(e); });
  cv.addEventListener("pointermove", e=>{ if(cv.hasPointerCapture(e.pointerId)) pick(e); });
  reset.onclick=()=>{ fr.input.value=0; box.checked=false; px=300; py=100; draw(); };
  fr.input.oninput=draw; box.onchange=draw; draw();
}

/* ======== 2. one frame across the boundary (day 14 code) ======== */
function vizFrame(host){
  const stage=frame(host, "One frame on day 14: what platform layer and game exchange",
    "Time runs downwards, and each column is one thing the two halves share. Step through, or click a box.");
  const grid=el("div","pfx");
  const code=el("div","vcode"), say=el("div","vsay");
  const COLS=[["memory","game_memory"],["input","game_input"],["picture","game_offscreen_buffer"],["sound","game_sound_output_buffer"]];
  grid.append(el("span","pfx-corner"));
  COLS.forEach(([n,t])=>grid.append(el("div","pfx-head",`<b>${n}</b><code>${t}</code>`)));

  /* one row per turn of one party; a cell is [kind, verb, what]: "w" changes the thing, "r" only reads it */
  const ROWS=[
    {who:"Platform", when:"once, at start", cells:[["w","creates","64 MB + 4 GB"],["w","creates","two of them"],["w","creates","1280 × 720 pixels"],["w","creates","one second of samples"]]},
    {who:"Platform", when:"each frame, before", cells:[null,["w","writes","buttons, sticks"],["w","writes","address, size, pitch"],["w","writes","how many are wanted"]]},
    {who:"Game", when:"one call", game:true, cells:[["w","reads, writes","its own state"],["r","reads","stick, button"],["w","writes","pixels"],["w","writes","samples"]]},
    {who:"Platform", when:"each frame, after", cells:[null,["w","swaps","new and old"],["r","reads","to the window"],["r","reads","to DirectSound"]]}
  ];
  const whos=[], cells=ROWS.map(()=>[]);
  const EDGE={2:"the call: into the game", 3:"the return: back to the platform"};
  ROWS.forEach((row,r)=>{
    if(EDGE[r]) grid.append(el("div","pfx-edge",`<span>${EDGE[r]}</span>`));
    const who=el("button","pfx-who"+(row.game?" game":""),`<b>${row.who}</b><span>${row.when}</span>`); who.type="button"; grid.append(who); whos.push(who);
    row.cells.forEach((c,i)=>{
      const at=el("div","pfx-cell"+(r===0?" first":"")+(r===ROWS.length-1?" last":""));
      if(c){ const b=el("button","pfx-act "+c[0],`<b>${c[1]}</b><span>${c[2]}</span>`); b.type="button"; b.setAttribute("aria-label",`${row.who}, ${row.when}: ${c[1]} ${COLS[i][0]}, ${c[2]}`); at.append(b); cells[r][i]=b; }
      grid.append(at);
    });
  });
  const foot=el("div","pfx-foot","The next frame starts again at the second row. The first row happens once, and what it made lasts as long as the program.");
  const key=el("div","pfx-key");
  key.append(el("span","",`<i class="w"></i>creates or changes it`), el("span","",`<i class="r"></i>only reads it`));

  /* row and the columns each step touches */
  const steps=[
    {row:0, cols:[0,1,2,3], code:"GameMemory.PermanentStorage = VirtualAlloc(BaseAddress, TotalSize, …);\nBuffer->Memory = VirtualAlloc(0, BitmapMemorySize, …);\nint16 *Samples = (int16 *)VirtualAlloc(0, SoundOutput.SecondaryBufferSize, …);\ngame_input Input[2] = {};", say:"Before the loop starts, the platform layer makes everything the two halves will share. The game allocates none of it."},
    {row:1, cols:[1], code:"XInputGetState(ControllerIndex, &ControllerState)", say:"A frame begins. The platform empties Windows’ message queue, reads each controller and translates the result into <code>game_input</code>, a structure with no Windows types in it."},
    {row:1, cols:[3], code:"GlobalSecondaryBuffer->GetCurrentPosition(&PlayCursor, &WriteCursor)", say:"It asks DirectSound how far playback has got and works out how many samples are needed."},
    {row:1, cols:[2], code:"Buffer.Memory = GlobalBackbuffer.Memory;", say:"It describes its back buffer: where the pixels are, how large, how many bytes per row. The <code>BITMAPINFO</code> stays on the platform side."},
    {row:2, cols:[0,1,2,3], code:"GameUpdateAndRender(&GameMemory, NewInput, &Buffer, &SoundBuffer);", say:"One call hands over all four. Everything the game gets on this frame comes through these arguments."},
    {row:2, cols:[0], code:"game_state *GameState = (game_state *)Memory->PermanentStorage;", say:"The game’s own state is laid over the start of the memory the platform gave it. It is still there on the next frame."},
    {row:2, cols:[0,1], code:"GameState->BlueOffset += (int)4.0f*(Input0->EndX);\nGameState->ToneHz = 256 + (int)(128.0f*(Input0->EndY));", say:"Input changes the state: the stick moves the picture and sets the pitch of the tone."},
    {row:2, cols:[2,3], code:"GameOutputSound(SoundBuffer, GameState->ToneHz);\nRenderWeirdGradient(Buffer, GameState->BlueOffset, GameState->GreenOffset);", say:"From the state the game fills the two buffers, with plain memory writes. It calls nothing in Windows."},
    {row:3, cols:[3], code:"Win32FillSoundBuffer(&SoundOutput, ByteToLock, BytesToWrite, &SoundBuffer);", say:"The call has returned. The platform copies the samples the game wrote into DirectSound’s ring buffer."},
    {row:3, cols:[2], code:"Win32DisplayBufferInWindow(&GlobalBackbuffer, DeviceContext, …);", say:"<code>StretchDIBits</code> copies the pixels the game wrote to the window."},
    {row:3, cols:[1], code:"game_input *Temp = NewInput;\nNewInput = OldInput;\nOldInput = Temp;", say:"The two input structures are swapped, so that next frame can compare against this one. Then the loop starts again."}
  ];
  stage.append(code, grid, foot, key, say);
  const show=i=>{ const s=steps[i];
    code.textContent=s.code; say.innerHTML=s.say;
    cells.forEach((row,r)=>row.forEach((b,c)=>{ if(b) b.classList.toggle("on", r===s.row && s.cols.includes(c)); }));
    whos.forEach((w,r)=>w.classList.toggle("on", r===s.row));
  };
  const st=stepbar(host, steps.length, show);
  /* a click goes to the step about that box: the narrowest one that includes its column */
  const stepFor=(r,c)=>{ let best=-1; steps.forEach((s,i)=>{ if(s.row===r && (c===null||s.cols.includes(c)) && (best<0 || (c!==null && s.cols.length<steps[best].cols.length))) best=i; }); return best; };
  cells.forEach((row,r)=>row.forEach((b,c)=>{ if(b) b.onclick=()=>st.set(stepFor(r,c)); }));
  whos.forEach((w,r)=>w.onclick=()=>st.set(stepFor(r,null)));
  holdHeight(host,[code,say], steps.length, k=>st.set(k), st.get);
}

/* ======== 3. reloading the game DLL (day 22 code) ======== */
function vizReload(host){
  const stage=frame(host, "One reload of the game, step by step", "Step through. Solid boxes are in the running process, dashed ones are files on disk.");
  const grid=el("div","pf-reload");
  const proc=el("div","pf-proc"); proc.append(el("div","pf-cap","win32_handmade.exe, running"));
  const mk=(cls,title,body)=>{ const d=el("div","pf-box "+cls,`<b>${title}</b><span></span>`); d.set=(t,h)=>{ d.querySelector("span").innerHTML=t; if(h!==undefined) d.querySelector("b").textContent=h; }; d.set(body); return d; };
  const plat=mk("","platform layer","window, back buffer, main loop");
  const memory=mk("","game memory","");
  const dll=mk("","loaded game code","");
  proc.append(plat, memory, dll);
  const disk=el("div","pf-disk"); disk.append(el("div","pf-cap","the build folder"));
  const src=mk("file","handmade.dll","");
  const tmp=mk("file","handmade_temp.dll","");
  disk.append(src,tmp);
  grid.append(proc,disk);
  const code=el("div","vcode"), say=el("div","vsay");
  stage.append(code, grid, say);
  const S=(c,o)=>Object.assign({code:c},o);
  const steps=[
    S("Game.UpdateAndRender(&GameMemory, NewInput, &Buffer);", {mem:"ToneHz, offsets, tSine: <b>in use</b>", dll:"<b>version 1</b>, called every frame", src:"version 1", tmp:"copy of version 1, locked while loaded", on:[dll,memory], say:"The game runs. The platform layer calls it through function pointers, and the game’s state sits in memory that the platform layer allocated."}),
    S("cl … handmade.cpp … -LD … -EXPORT:GameUpdateAndRender", {mem:"unchanged", dll:"<b>version 1</b>, still running", src:"<b>version 2</b>, just written", tmp:"copy of version 1, locked", on:[src], say:"You edit <code>handmade.cpp</code> and run the build. The compiler can write the new <code>handmade.dll</code> because the running program loaded a <i>copy</i> under another name."}),
    S("if(CompareFileTime(&NewDLLWriteTime, &Game.DLLLastWriteTime) != 0)", {mem:"unchanged", dll:"<b>version 1</b>", src:"version 2, <b>newer time stamp</b>", tmp:"copy of version 1", on:[plat,src], say:"At the top of a frame the platform layer compares the file’s last write time with the one it remembered."}),
    S("Win32UnloadGameCode(&Game);   // FreeLibrary", {mem:"<b>unchanged</b>: it is not part of the DLL", dll:"<b>none</b>; the pointers aim at empty stubs", src:"version 2", tmp:"no longer locked", on:[dll,memory], say:"The old code is unloaded. Its functions and its <code>static</code> variables are gone. The game memory stays, because the platform layer owns it."}),
    S("CopyFile(SourceDLLName, TempDLLName, FALSE);", {mem:"unchanged", dll:"none", src:"version 2", tmp:"<b>copy of version 2</b>", on:[src,tmp], say:"The new file is copied over the temporary one, so that the original stays free for the next build."}),
    S("Result.GameCodeDLL = LoadLibraryA(TempDLLName);\nGetProcAddress(Result.GameCodeDLL, \"GameUpdateAndRender\");", {mem:"unchanged", dll:"<b>version 2</b>, pointers refreshed", src:"version 2", tmp:"copy of version 2, locked", on:[plat,dll,tmp], say:"Windows maps the new DLL, and the platform layer looks the two exported functions up again by name."}),
    S("Game.UpdateAndRender(&GameMemory, NewInput, &Buffer);", {mem:"same values, <b>now read by version 2</b>", dll:"<b>version 2</b>", src:"version 2", tmp:"copy of version 2", on:[dll,memory], say:"The next frame runs the new code on the old state. The window never closed and nothing was reloaded from a save file."})
  ];
  const all=[plat,memory,dll,src,tmp];
  const show=i=>{ const s=steps[i];
    code.textContent=s.code; say.innerHTML=s.say;
    memory.set(s.mem); dll.set(s.dll); src.set(s.src); tmp.set(s.tmp);
    all.forEach(b=>b.classList.toggle("on", s.on.includes(b)));
  };
  const st=stepbar(host, steps.length, show);
  holdHeight(host,[code,grid,say], steps.length, k=>st.set(k), st.get);
}

/* ======== 4. looped live code editing, with the day 25 movement code ======== */
function vizLoop(host){
  const stage=frame(host, "One recorded jump, replayed with changed code", "Move a slider to change a constant in the code. Click or drag along the recorded input, or on a path, to pick a frame.");
  const W=470, H=272, OX=88, OY=-150;                      /* the canvas shows this fixed part of the game's screen */
  /* recorded input: the stick is pushed right from frame 11 to 81 and, like a thumb, not held at one exact value; A is pressed on frame 36 */
  const input=[];
  for(let i=0;i<91;i++){
    const n=i-9, on=n>0&&n<72, edge=Math.min(1, n/4, (72-n)/4);
    input.push({x:on?Math.fround(edge*(0.8+0.2*Math.sin(n*0.14))):0, a:i===35});
  }
  const N=input.length;
  function run(c){                                         /* one pass from the saved memory */
    const F=Math.fround, speed=F(c.speed), jump=F(c.jump), half=F(F(0.5)*F(Math.PI)), step=F(0.033);   /* 32-bit, as in the game */
    let X=100, Y=100, t=0, top=100; const path=[];
    for(const i of input){
      for(let n=0;n<5;n++){                                 /* day 25: five controllers, the gamepad is one of them */
        const pad = n===1;
        if(pad) X += Math.trunc(F(speed*i.x));
        if(t>0) Y += Math.trunc(F(jump*F(Math.sin(F(half*t)))));
        if(pad && i.a) t=4;
        t = F(t-step);
      }
      top=Math.min(top,Y); path.push([X,Y,t,i]);
    }
    path.high=100-top; path.far=X-100;
    return path;
  }
  const THEN={speed:4, jump:5}, FIRST={speed:4, jump:7};   /* the code while recording; the change shown at the start */
  const sl={speed:slider("move", 2, 7, FIRST.speed, 0.01), jump:slider("jump push", 2, 7, FIRST.jump, 0.01)};
  const num=v=>v.toFixed(2).replace(/0$/,"");               /* 4.0, 4.5, 4.25 */

  /* the recorded input as a strip: it is the same whatever the code does */
  const rec=el("div","pfl-rec"), tape=el("div","pfl-tape"), head=el("i","pfl-head");
  const lane=(name, on, text)=>{ const l=el("div","pfl-lane"); let a=input.findIndex(on), b=N-1; while(!on(input[b])) b--;
    const m=el("b","",text); m.style.left=a/N*100+"%"; m.style.width=(b-a+1)/N*100+"%";
    if(b>a){ const s=input.slice(a,b+1); m.style.clipPath=`polygon(0 100%,${s.map((v,i)=>`${(i+0.5)/s.length*100}% ${(1-v.x)*100}%`).join()},100% 100%)`; }   /* the height is the stick's value */
    l.append(m); tape.append(l); return el("span","",name); };
  const names=el("div","pfl-names"); names.append(lane("stick", i=>i.x, ""), lane("A", i=>i.a, ""));
  tape.append(head); rec.append(el("div","pfl-title","recorded input, the same in every pass"), names, tape);

  const controls=el("div","pf-controls"); controls.append(sl.speed.wrap, sl.jump.wrap);
  const code=el("div","vcode pf-live");
  const key=el("div","pfl-key");
  const cv=el("canvas","pf-screen pf-path"); cv.width=W*2; cv.height=H*2; cv.setAttribute("aria-label","The path of the player square with the recorded code and with the changed code");
  const read=el("div","pf-read pf-three");
  const note=el("div","vsay","Each pass begins by copying the saved memory back: <code>PlayerX</code> 100, <code>PlayerY</code> 100, <code>tJump</code> 0. Then the recorded input is fed in, frame by frame. Memory and input are the same every time, so any difference between the two paths comes from the code.<br>The square always moves by whole pixels of the game’s picture, because <code>(int)</code> drops the fraction of each result; the lines only join its positions. A slightly larger constant still changes the path: the stick and the sine give a different value each time, and some of the results reach the next whole number.");
  stage.append(rec, controls, code, key, cv, read, note);
  const bar=el("div","vbar"), play=el("button","primary",""), reset=el("button","","↺ Reset"), pos=el("span","vpos");
  bar.append(play, reset, pos); host.append(bar);
  const ctx=cv.getContext("2d"), old=run(THEN);
  let now=old, f=48, running=!matchMedia("(prefers-reduced-motion: reduce)").matches, seen=false, last=0;
  const label=()=>{ play.textContent=running?"❚❚ Pause":"▶ Play"; };
  const cur=()=>({speed:+sl.speed.input.value, jump:+sl.jump.input.value});
  function recompute(){
    const c=cur(); now=run(c);
    for(const k in sl) sl[k].out.textContent=num(c[k]);
    reset.classList.toggle("changed", c.speed!==FIRST.speed||c.jump!==FIRST.jump);
    code.innerHTML=
      `PlayerX += (int)(<b>${num(c.speed)}f</b>*StickX);\n`+
      `if(tJump &gt; 0) PlayerY += (int)(<b>${num(c.jump)}f</b>*sinf(0.5f*Pi32*tJump));\n`+
      `if(ActionDown) tJump = 4.0;\ntJump -= 0.033f;`;
    key.innerHTML=
      `<div><i class="then"></i><span>code while recording: move ${THEN.speed.toFixed(1)}, push ${THEN.jump.toFixed(1)}</span><b>${old.high} pixels high, ${old.far} far</b></div>`+
      `<div><i class="now"></i><span>code now: move ${num(c.speed)}, push ${num(c.jump)}</span><b>${now.high} pixels high, ${now.far} far</b></div>`;
    draw();
  }
  function line(path, style, width, dash){
    ctx.strokeStyle=style; ctx.lineWidth=width; ctx.setLineDash(dash); ctx.lineJoin="round"; ctx.beginPath(); ctx.moveTo(105,105);
    for(const p of path) ctx.lineTo(p[0]+5, p[1]+5);
    ctx.stroke();
  }
  function draw(){
    ctx.setTransform(2,0,0,2,-OX*2,-OY*2); ctx.clearRect(OX,OY,W,H);
    line(now, css("--accent")||"#d9622b", 3, []);
    line(old, css("--muted")||"#888", 1.5, [5,4]);
    ctx.setLineDash([]);
    const [gx,gy]=old[f], [X,Y,t,i]=now[f];
    ctx.strokeStyle=css("--muted")||"#888"; ctx.lineWidth=1.5; ctx.strokeRect(gx,gy,10,10);
    ctx.fillStyle=css("--fg")||"#222"; ctx.fillRect(X,Y,10,10);
    head.style.left=(f+0.5)/N*100+"%";
    read.innerHTML=
      `<div><span>code now:</span></div><div><span>PlayerX</span><b>${X}</b></div><div><span>PlayerY</span><b>${Y}</b></div><div><span>tJump</span><b>${t.toFixed(2)}</b></div>`+
      `<div><span>stick</span><b>${i.x.toFixed(2)}</b></div><div><span>A</span><b>${i.a?"down":"up"}</b></div>`;
    pos.textContent=`frame ${f+1} of ${N} · 30 a second`;
  }
  function tick(ts){
    if(running && seen){
      if(ts-last>=1000/30-1){ f=(f+1)%N; last=Math.max(last+1000/30, ts-1000/30); draw(); }
      requestAnimationFrame(tick);
    }
  }
  const go=()=>{ if(running && seen) requestAnimationFrame(tick); };
  new IntersectionObserver(es=>{ const v=es[es.length-1].isIntersecting; if(v!==seen){ seen=v; go(); } }).observe(host);
  const pick=n=>{ if(n!==f){ f=n; draw(); } };
  const onTape=e=>{ const r=tape.getBoundingClientRect(); pick(Math.max(0,Math.min(N-1,Math.floor((e.clientX-r.left)/r.width*N)))); };
  /* the frame whose square, on either path, is nearest the pointer */
  const onPath=e=>{
    const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*W+OX-5, y=(e.clientY-r.top)/r.height*H+OY-5;
    let best=f, score=Infinity;
    for(const path of [now,old]) path.forEach((p,i)=>{ const v=Math.hypot(p[0]-x,p[1]-y); if(v<score){ score=v; best=i; } });
    pick(best);
  };
  for(const [box,seek] of [[tape,onTape],[cv,onPath]]){
    box.addEventListener("pointerdown", e=>{ if(e.button) return; running=false; label(); box.setPointerCapture(e.pointerId); e.preventDefault(); seek(e); });
    box.addEventListener("pointermove", e=>{ if(box.hasPointerCapture(e.pointerId)) seek(e); });
  }
  play.onclick=()=>{ running=!running; label(); go(); };
  reset.onclick=()=>{ sl.speed.input.value=FIRST.speed; sl.jump.input.value=FIRST.jump; recompute(); };
  for(const k in sl) sl[k].input.oninput=recompute;
  label(); recompute();
  new MutationObserver(draw).observe(document.documentElement,{attributes:true});
}

/* ======== 5. a debugger-style memory window on a buffer small enough to show whole ======== */
function vizMemory(host){
  const W=16, H=16, N=W*H, HIGH="000001C4", LOW=0xA3F80000;  /* example address */
  const NAMES=["Blue","Green","Red","unused"], CH=["B","G","R","X"];
  const SKY=[135,206,235];                                  /* flat colour behind the head */
  const stage=frame(host, "A small back buffer and its bytes in memory",
    "Point at a pixel or a byte to see both. Click a pixel or a byte to keep it, or drag across the picture; click it again to let go. Drag a byte sideways, or up and down, to change it (sideways on a touch screen), or type two hex digits.");
  const mem=new Uint8Array(N*4), base=new Uint8Array(N*4);    /* base: what a highlighted byte differs from */
  let pitch=W, asInt=false, per=host.clientWidth && host.clientWidth<520 ? 8 : 16, sel=(4*W+5)*4, hov=null, nibble=0;
  let whole=false, kept=false, drag=null, dragged=false;    /* kept: pointing elsewhere no longer changes what is shown */
  const art=new Uint8Array(N*4);                             /* the picture as loaded: B G R 0 */
  for(let i=0;i<N;i++) art.set([SKY[2],SKY[1],SKY[0],0], i*4);
  const load=()=>{ mem.set(art); base.set(art); };
  load();

  const tools=el("div","pfm-tools");
  function choice(label, items, get, set){
    const g=el("div","vbar pfm-choice"); g.append(el("span","",label));
    const bs=items.map(([text,v])=>{ const b=el("button","",text); b.type="button"; b.onclick=()=>{ set(v); draw(true); }; g.append(b); return [b,v]; });
    tools.append(g);
    return ()=>bs.forEach(([b,v])=>{ const on=get()===v; b.classList.toggle("primary",on); b.setAttribute("aria-pressed",on); });
  }
  const marks=[
    choice("show memory as", [["bytes",false],["4-byte integers",true]], ()=>asInt, v=>asInt=v),
    choice("bytes per line", [["8",8],["16",16],["32",32]], ()=>per, v=>per=v),
    choice("draw with a pitch of", [["60",15],["64",16],["68",17]], ()=>pitch, v=>pitch=v),
  ];
  const act=el("div","vbar pfm-choice"), scroll=el("button","","Move picture one pixel"), reset=el("button","","↺ Reset");
  scroll.type=reset.type="button"; act.append(scroll,reset); tools.append(act);

  const code=el("div","vcode");
  code.textContent="uint32 *Pixel = (uint32 *)Memory + Y*16 + X;\n*Pixel = (Red << 16) | (Green << 8) | Blue;";

  const top=el("div","pfm-top"), pic=el("div","pfm-pic"), grid=el("div","pfm-grid"), real=el("canvas","pfm-real"), side=el("div","");
  real.width=17; real.height=18; real.setAttribute("aria-label","The same picture at actual size");
  const cells=[];
  for(let i=0;i<N;i++){ const c=el("button","pfm-px"); c.type="button"; c.dataset.i=i*4; c.dataset.pixel=1; c.tabIndex=-1; grid.append(c); cells.push(c); }
  const realCap=el("div","pfm-realcap"); realCap.append(real, el("span","","actual size"));
  pic.append(grid, realCap);

  const watch=el("div","pfm-watch"), sliders=el("div","pfm-sliders");
  const rows=["address","pixel","byte","value","as a uint32"].map(n=>{ const d=el("div"), b=el("b"); d.append(el("span","",n), b); watch.append(d); return b; });
  const sl=[2,1,0,3].map(ch=>{ const s=slider(NAMES[ch],0,255,0); sliders.append(s.wrap);
    s.input.oninput=()=>{ const i=(sel&~3)+ch; write(i,+s.input.value); sel=i; whole=false; kept=true; hov=null; draw(); }; return [ch,s]; });
  side.append(watch, sliders); top.append(pic, side);

  const strip=el("div","pfm-strip"), bits=[];
  for(let i=0;i<N;i++){ const s=el("i"); s.dataset.i=i*4; s.dataset.pixel=1; strip.append(s); bits.push(s); }
  const head=el("div","pfm-head"), box=el("div","pfm-mem");
  box.tabIndex=0; box.setAttribute("aria-label","Memory window. Arrow keys move, hex digits change the selected byte.");
  const say=el("div","vsay");
  stage.append(tools, code, top, el("div","pf-cap","The same 256 pixels in the order they lie in memory:"), strip, head, box, say);

  const rgb=p=>`rgb(${mem[p*4+2]},${mem[p*4+1]},${mem[p*4]})`;
  const order=p=>asInt ? [3,2,1,0].map(c=>p*4+c) : [0,1,2,3].map(c=>p*4+c);
  function write(i,v){ mem[i]=v; }
  /* touch the page only where a value differs from last time, so that hovering stays cheap */
  const last=new WeakMap();
  function put(e,key,v,apply){ let o=last.get(e); if(!o) last.set(e,o={}); if(o[key]!==v){ o[key]=v; apply(v); } }
  const paint=(e,v)=>put(e,"bg",v,x=>e.style.background=x), cls=(e,v)=>put(e,"cls",v,x=>e.className=x);

  let spans=[], swatches=[], built="";
  function build(){
    const k=per+"/"+asInt; if(k===built) return; built=k; spans=[]; swatches=[];
    box.textContent=""; const lines=document.createDocumentFragment();
    for(let a=0;a<N*4;a+=per){
      const line=el("div","pfm-line"), bytes=el("span","pfm-bytes"), sw=el("span","pfm-sw");
      line.append(el("span","pfm-addr",hex(LOW+a,8)), bytes);
      for(let p=a/4;p<(a+per)/4;p++){
        const g=el("span","pfm-g");
        for(const i of order(p)){ const s=el("span","pfm-b"); s.dataset.i=i; s.dataset.ch=i&3; g.append(s); spans[i]=s; }
        bytes.append(g);
        const q=el("i"); q.dataset.i=p*4; q.dataset.pixel=1; sw.append(q); swatches[p]=q;
      }
      line.append(sw); lines.append(line);
    }
    box.append(lines);
  }

  function draw(reveal){
    build(); marks.forEach(m=>m());
    reset.classList.toggle("changed", pitch!==W || mem.some((v,k)=>v!==art[k]));   /* lit while there is something to put back */
    head.innerHTML=`<span>Memory window</span><span>${asInt?"each group reads XX RR GG BB, XX unused":"each group is BB GG RR XX, lowest address first"}</span>`;
    const i=hov?hov.i:sel, pixelOnly=hov?hov.pixel:whole, p=i>>2, ch=i&3, x=p%W, y=p/W|0;
    for(let k=0;k<N;k++){
      const c=rgb(k), on=k===p?" on":"";
      paint(cells[k],c); paint(bits[k],c);
      cls(cells[k],"pfm-px"+on); cls(bits[k],(k>0&&k%pitch===0?"start":"")+on);
      put(cells[k],"name",`pixel ${k%pitch}, ${k/pitch|0}`,v=>cells[k].setAttribute("aria-label",v));
    }
    grid.style.gridTemplateColumns=`repeat(${pitch},var(--pfm-cell))`;
    const g=real.getContext("2d"); g.clearRect(0,0,17,18);
    for(let k=0;k<N;k++){ g.fillStyle=rgb(k); g.fillRect(k%pitch, k/pitch|0, 1, 1); }
    spans.forEach((s,k)=>{ put(s,"t",hex(mem[k],2),v=>s.textContent=v); cls(s,"pfm-b"+(k>>2===p?" in":"")+(k===i&&!pixelOnly?" on":"")+(mem[k]!==base[k]?" new":"")); });
    swatches.forEach((q,k)=>{ paint(q,rgb(k)); cls(q,k===p?"on":""); });

    const addr=HIGH+hex(LOW+(pixelOnly?p*4:i),8), col=p%pitch, row=p/pitch|0;
    const v32=((mem[p*4+3]<<24)|(mem[p*4+2]<<16)|(mem[p*4+1]<<8)|mem[p*4])>>>0;
    rows[0].innerHTML=`0x${addr}<small>Memory + ${(pixelOnly?p*4:i)}</small>`;
    rows[1].innerHTML=`X ${col}, Y ${row}${kept?" · kept":""}<small>${row} × ${pitch*4} + ${col} × 4${pixelOnly?"":" + "+ch}</small>`;
    rows[2].innerHTML=pixelOnly?`four bytes<small>Blue, Green, Red, unused</small>`:`${NAMES[ch]}<small>byte ${ch} of the pixel</small>`;
    rows[3].innerHTML=pixelOnly?`R ${mem[p*4+2]}  G ${mem[p*4+1]}  B ${mem[p*4]}`:`0x${hex(mem[i],2)} = ${mem[i]}`;
    rows[4].innerHTML=`0x${hex(v32,8)}<em style="background:${rgb(p)}"></em>`;
    sl.forEach(([c,s])=>{ s.input.value=mem[p*4+c]; s.out.textContent=mem[p*4+c]; });

    say.innerHTML = pitch!==W
      ? `The bytes have not changed. Only the assumed row length has: with a pitch of <b>${pitch*4}</b> instead of 64, each row starts ${pitch>W?"one pixel later":"one pixel earlier"} than the one it was written as, and the picture slants.`
      : asInt
      ? "The same bytes, four at a time as one number. x86 stores the lowest byte first, so the number reads <b>XX RR GG BB</b> while memory holds <b>BB GG RR XX</b>. XX is the unused byte."
      : `In memory the rows follow one another without a break. The pitch of 64 says where each row of the picture begins: here ${64/per} lines of this window make a row. The fourth byte is stored but not shown.`;

    if(reveal){ const s=spans[i]; if(s){ const line=s.closest(".pfm-line"), t=line.offsetTop;
      if(t<box.scrollTop || t+line.offsetHeight>box.scrollTop+box.clientHeight) box.scrollTop=t-box.clientHeight/2; } }
  }

  const target=e=>{ const t=e.target.closest("[data-i]"); return t && {i:+t.dataset.i, pixel:!!t.dataset.pixel, el:t}; };
  stage.addEventListener("pointerover", e=>{ if(e.pointerType!=="mouse"||kept||drag) return; const t=target(e); if(!t) return;
    hov=t; draw(!box.contains(t.el)); });
  stage.addEventListener("pointerout", e=>{ if(e.pointerType!=="mouse"||!hov) return;
    if(!(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-i]"))){ hov=null; draw(); } });
  /* dragging over the picture or the strip of pixels moves the kept pixel along */
  let sweep=null;
  for(const area of [grid, strip]) area.addEventListener("pointerdown", e=>{ const t=target(e); if(!t||e.button) return;
    sweep={id:e.pointerId, area, from:t.i, moved:false}; if(e.pointerType==="mouse") e.preventDefault(); });
  window.addEventListener("pointermove", e=>{ if(!sweep||e.pointerId!==sweep.id) return;
    const under=document.elementFromPoint(e.clientX,e.clientY), c=under&&under.closest("[data-pixel]");
    if(!c||!sweep.area.contains(c)||(!sweep.moved&&+c.dataset.i===sweep.from)) return;
    sweep.moved=true; if(sel>>2!==+c.dataset.i>>2||!whole||!kept){ sel=+c.dataset.i; whole=true; kept=true; hov=null; nibble=0; draw(true); } });
  const let_go=e=>{ if(!sweep||e.pointerId!==sweep.id) return; if(sweep.moved) dragged=true; sweep=null; };
  window.addEventListener("pointerup", let_go); window.addEventListener("pointercancel", let_go);
  stage.addEventListener("click", e=>{ const t=target(e); if(!t) return;
    if(dragged){ dragged=false; return; }                    /* the click that ends a drag changes nothing */
    const again=kept && whole===t.pixel && (t.pixel ? sel>>2===t.i>>2 : sel===t.i);
    sel=t.i; whole=t.pixel; kept=!again; nibble=0; hov=again&&e.pointerType==="mouse"?t:null;
    if(box.contains(t.el)) box.focus({preventScroll:true}); draw(!box.contains(t.el)); });
  /* dragging a byte: right or up raises it, left or down lowers it, one step per screen pixel */
  stage.addEventListener("pointerdown", ()=>{ dragged=false; }, true);
  box.addEventListener("pointerdown", e=>{ const t=target(e); if(!t||t.pixel||e.button) return;
    drag={i:t.i, x:e.clientX, y:e.clientY, from:mem[t.i], moved:false, el:t.el, id:e.pointerId};
    t.el.setPointerCapture(e.pointerId); if(e.pointerType==="mouse") e.preventDefault(); });
  box.addEventListener("pointermove", e=>{ if(!drag||e.pointerId!==drag.id) return;
    const d=(e.clientX-drag.x)-(e.clientY-drag.y);
    if(!drag.moved){ if(Math.abs(d)<4) return; drag.moved=true; sel=drag.i; whole=false; kept=true; hov=null; nibble=0; box.focus({preventScroll:true}); }
    write(drag.i, Math.max(0, Math.min(255, Math.round(drag.from+d)))); draw(); });
  const drop=e=>{ if(!drag||e.pointerId!==drag.id) return; dragged=drag.moved; drag=null; };
  box.addEventListener("pointerup", drop); box.addEventListener("pointercancel", drop);
  box.addEventListener("keydown", e=>{
    if(e.ctrlKey||e.metaKey||e.altKey) return;
    const at=()=>order(sel>>2).indexOf(sel);
    const move=d=>{ const n=(sel>>2)*4+at()+d; if(n>=0&&n<N*4) sel=order(n>>2)[n&3]; };
    if(e.key==="Escape"){ kept=false; nibble=0; draw(); return; }
    if(/^[0-9a-f]$/i.test(e.key)){
      const d=parseInt(e.key,16);
      write(sel, nibble ? (mem[sel]&0xF0)|d : (d<<4)|(mem[sel]&0x0F));
      if(nibble) move(1); nibble^=1;
    } else if(e.key==="ArrowRight"){ move(1); nibble=0; }
    else if(e.key==="ArrowLeft"){ move(-1); nibble=0; }
    else if(e.key==="ArrowDown"){ if(sel+per<N*4) sel+=per; nibble=0; }
    else if(e.key==="ArrowUp"){ if(sel-per>=0) sel-=per; nibble=0; }
    else return;
    e.preventDefault(); whole=false; kept=true; hov=null; draw(true);
  });
  scroll.onclick=()=>{ const old=mem.slice(); base.set(old);
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) for(let c=0;c<4;c++) write((y*W+x)*4+c, old[(y*W+(x+1)%W)*4+c]);
    draw(); };
  reset.onclick=()=>{ load(); pitch=W; nibble=0; sel=(4*W+5)*4; whole=kept=false; hov=null; draw(true); };
  draw(true);

  /* The picture: the early hero head (art_hero.js, as on the GPU pages), cropped to its
     opaque part and reduced to 16 × 16 by averaging, over the flat colour. */
  function fromArt(img){
    const cv=el("canvas"); cv.width=img.width; cv.height=img.height;
    const g=cv.getContext("2d"); g.drawImage(img,0,0);
    const d=g.getImageData(0,0,cv.width,cv.height).data;
    let x0=cv.width, y0=cv.height, x1=0, y1=0;
    for(let y=0;y<cv.height;y++) for(let x=0;x<cv.width;x++) if(d[(y*cv.width+x)*4+3]>127){ x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x+1); y1=Math.max(y1,y+1); }
    const side=Math.max(x1-x0,y1-y0), ox=(x0+x1-side)/2, oy=(y0+y1-side)/2, S=6;
    for(let j=0;j<H;j++) for(let i=0;i<W;i++){
      const sum=[0,0,0];
      for(let sy=0;sy<S;sy++) for(let sx=0;sx<S;sx++){
        const x=Math.floor(ox+(i+(sx+.5)/S)*side/W), y=Math.floor(oy+(j+(sy+.5)/S)*side/H);
        const at=(y*cv.width+x)*4, alpha=x>=0&&y>=0&&x<cv.width&&y<cv.height ? d[at+3]/255 : 0;
        for(let c=0;c<3;c++) sum[c]+=(alpha ? d[at+c]*alpha : 0)+SKY[c]*(1-alpha);
      }
      art.set([Math.round(sum[2]/(S*S)), Math.round(sum[1]/(S*S)), Math.round(sum[0]/(S*S)), 0], (j*W+i)*4);
    }
    load(); draw(true);
  }
  if(window.HERO_ART && HERO_ART.head){ const img=new Image(); img.onload=()=>fromArt(img); img.src=HERO_ART.head; }
  else{                                                      /* without the art file: a plain stand-in face */
    for(let i=0;i<N;i++){ const x=i%W-7.5, y=(i/W|0)-7.5; if(x*x+y*y<49){ const eye=(i/W|0)===9 && (i%W===5||i%W===10);
      art.set(eye ? [20,30,50,0] : y<-1 ? [60,100,140,0] : [150,200,240,0], i*4); } }
    load(); draw(true);
  }
}

/* ======== 6. the sound buffer: two cursors, and the stretch written each frame (day 24 and later) ======== */
function vizSound(host){
  const RATE=192000, SIZE=RATE, HZ=30, F=RATE/HZ, SAFETY=Math.floor(F/3), FRAMES=60, SPAN=5*F;   /* 60 frames are two turns of the buffer, so playing can go round without a jump */
  const SLOW=10;                                       /* Play runs this many times slower than the sound */
  const PHASE=2816;                                    /* frames do not line up with the start of the buffer */
  const ms = b => Math.round(b/(RATE/1000));
  const stage=frame(host, "Which bytes of the sound buffer are written in one frame",
    "Change how far ahead the write cursor is (the sound card) and when in the frame the sound is computed, then step through frames at 30 a second, press Play, or click or drag in the bar or the ring. The machine of day 20 had about 30 ms; here the cursors advance perfectly evenly, which real ones do not.");
  const gap=slider("write cursor ahead, ms", 3, 70, 10), when=slider("computed at, ms into frame", 1, 30, 8);
  const flip=el("label","pf-check"), box=el("input"); box.type="checkbox"; flip.append(box, el("span","","days 20–23: add a whole frame"));
  const code=el("div","vcode pfs-code");
  const lines=["","if(WriteCursor + SafetyBytes &lt; FrameBoundary)","    TargetCursor = FrameBoundary + BytesPerFrame;","else","    TargetCursor = WriteCursor + BytesPerFrame + SafetyBytes;"]
    .map(t=>{ const d=el("div","",t); code.append(d); return d; });

  const view=el("div","pfs-view"), flips=el("div","pfs-flips"), cur=el("div","pfs-lane pfs-cur"), buf=el("div","pfs-lane pfs-buf"), pics=el("div","pfs-lane pfs-pics");
  view.append(flips, cur, buf, pics);
  const seg=(lane,cls)=>{ const d=el("div",cls); lane.append(d); return d; };
  const marks=[0,1,2,3,4].map(()=>seg(flips,"pfs-flip"));
  const sPlayed=seg(buf,"pfs-played"), sHeld=seg(buf,"pfs-held"), sOld=seg(buf,"pfs-old"), sNew=seg(buf,"pfs-new"), sLater=seg(buf,"pfs-played");
  const cPlay=seg(cur,"pfs-mark pfs-play"), cWrite=seg(cur,"pfs-mark pfs-write"); cPlay.append(el("span","","play")); cWrite.append(el("span","","write"));
  const next=seg(pics,"pfs-brace"); next.append(el("span","","next picture on screen"));

  const legend=el("div","pfs-legend");
  [["pfs-played","played"],["pfs-held","too late to change"],["pfs-old","written earlier"],["pfs-new","written this frame"]]
    .forEach(([c,t])=>{ const s=el("span"); s.append(el("i",c), document.createTextNode(t)); legend.append(s); });

  /* the whole buffer, drawn as the ring it is used as: byte 0 at the top, going round clockwise */
  const ringCode=el("div","vcode");
  ringCode.textContent="GlobalSecondaryBuffer->Play(0, 0, DSBPLAY_LOOPING);\nByteToLock = (RunningSampleIndex*BytesPerSample) % SecondaryBufferSize;";
  const NS="http://www.w3.org/2000/svg", R0=86, C=2*Math.PI*R0, OUT=101, CO=2*Math.PI*OUT;
  const svg=(tag,attrs,parent)=>{ const e=document.createElementNS(NS,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); if(parent) parent.append(e); return e; };
  const wheel=svg("svg",{viewBox:"0 0 260 260",class:"pfs-wheel",role:"img","aria-label":"The one-second sound buffer as a ring, with the play and write cursors going round it"});
  const hatch=svg("pattern",{id:"pfs-hatch",patternUnits:"userSpaceOnUse",width:5,height:5,patternTransform:"rotate(45)"}, svg("defs",{},wheel));
  svg("rect",{width:2,height:5},hatch);
  const arc=(cls,r)=>svg("circle",{cx:130,cy:130,r:r||R0,class:cls,transform:"rotate(-90 130 130)"},wheel);
  arc("pfs-r-played"); const aHeld=arc("pfs-r-held"), aOld=arc("pfs-r-old"), aNew=arc("pfs-r-new"), aWin=arc("pfs-r-win",OUT);
  svg("line",{x1:130,y1:130-R0-14,x2:130,y2:130-R0+14,class:"pfs-r-zero"},wheel);
  const hand=(cls,from,to)=>svg("line",{x1:130,x2:130,y1:130-from,y2:130-to,class:cls},wheel);
  const hPlay=hand("pfs-r-hand",R0-13,R0+22), hWrite=hand("pfs-r-hand",R0-22,R0+13);
  const tPlay=svg("text",{},wheel), tWrite=svg("text",{},wheel); tPlay.textContent="play"; tWrite.textContent="write";
  const mid1=svg("text",{x:130,y:126,class:"pfs-r-mid"},wheel), mid2=svg("text",{x:130,y:144},wheel);

  const play=el("button","primary","▶ Play"); play.type="button";
  const side=el("div","pfs-side"), playBar=el("div","vbar");
  const reset=el("button","","↺ Reset"); reset.type="button";
  playBar.append(play, reset, el("span","vpos",`${SLOW} times slower than the sound`));
  side.append(el("p","","All of the buffer, one second of sound, used as a ring: after byte 191,999 comes byte 0 again. The dashed mark at the top is byte 0. The thin line outside is the part enlarged above, which moves along with the play cursor."), playBar);
  const whole=el("div","pfs-whole"); whole.append(wheel, side);

  const read=el("div","pfs-read");
  const rows=["play cursor","write cursor","byte to lock","target cursor","bytes to write","Lock returns"].map(n=>{ const d=el("div"), b=el("b"); d.append(el("span","",n), b); read.append(d); return b; });
  const note=el("div","vsay pfs-say");
  stage.append(gap.wrap, when.wrap, flip, code, view, legend, ringCode, whole, read, note);

  let k=1, t=0, playing=false, seen=true, last=0;
  let free=false;                                      /* true once time was set by playing or dragging, not by stepping */
  const moment=()=>k*F+(+when.input.value)*192;         /* when frame k computes its sound */
  /* touch the page only where something differs, so that playing stays cheap */
  const had=new WeakMap();
  const put=(e,key,v,apply)=>{ let o=had.get(e); if(!o) had.set(e,o={}); if(o[key]!==v){ o[key]=v; apply(v); } };
  const text=(e,v)=>put(e,"t",v,x=>e.textContent=x), html=(e,v)=>put(e,"h",v,x=>e.innerHTML=x);
  const css=(e,key,v)=>put(e,key,v,x=>e.style[key]=x), attr=(e,key,v)=>put(e,key,v,x=>e.setAttribute(key,x));
  const place=(d,a,b,origin,span)=>{ const x=Math.max(0,(a-origin)/span), y=Math.min(1,(b-origin)/span);
    css(d,"left",(x*100).toFixed(3)+"%"); css(d,"width",(Math.max(0,y-x)*100).toFixed(3)+"%"); };
  const mod=b=>(((b+PHASE)%SIZE)+SIZE)%SIZE;           /* from time, counted in bytes, to a place in the buffer */
  const bend=(e,a,b,c)=>{ const len=Math.max(0,b-a)/SIZE*c; attr(e,"stroke-dasharray",len.toFixed(2)+" "+(c-len).toFixed(2)); attr(e,"stroke-dashoffset",(c-mod(a)/SIZE*c).toFixed(2)); };
  const turn=(e,b)=>attr(e,"transform",`rotate(${(mod(b)/SIZE*360).toFixed(2)} 130 130)`);
  const label=(e,b,r)=>{ const q=mod(b)/SIZE*2*Math.PI; attr(e,"x",(130+r*Math.sin(q)).toFixed(1)); attr(e,"y",(134-r*Math.cos(q)).toFixed(1)); };

  function draw(){
    const g=+gap.input.value*192, a=+when.input.value*192, bug=box.checked;
    text(gap.out,gap.input.value); text(when.out,when.input.value);
    const P=k*F+a, boundary=P+(bug?F:F-a), low=P+g+SAFETY<boundary;
    const T=low?boundary+F:Math.floor((P+g+F+SAFETY)/4)*4, R=T-F;   /* whole 4-byte samples; the previous frame stopped one frame short of T */
    const done=t>=P;                                     /* has this frame's sound been computed yet? */
    const now=t, W=t+g, end=done?T:R;
    const nextFlip=(k+1)*F, origin=now-F;               /* the view moves with the play cursor, so time only goes forward */
    html(lines[0],"FrameBoundary = PlayCursor + "+(bug?"<b>ExpectedSoundBytesPerFrame</b>;":"<b>ExpectedBytesUntilFlip</b>;"));
    lines.forEach((d,n)=>put(d,"off", low ? n>2 : n===2, v=>d.classList.toggle("off",v)));
    marks.forEach((m,n)=>{ css(m,"left",((((k+n)*F)-origin)/SPAN*100)+"%"); text(m,n===1?"next flip":"flip"); });
    place(sPlayed,origin,now,origin,SPAN); place(sHeld,now,W,origin,SPAN); place(sOld,W,R,origin,SPAN); place(sNew,R,end,origin,SPAN); place(sLater,end,origin+SPAN,origin,SPAN);
    css(cPlay,"left",((now-origin)/SPAN*100).toFixed(3)+"%"); css(cWrite,"left",((W-origin)/SPAN*100).toFixed(3)+"%");
    place(next,nextFlip,nextFlip+F,origin,SPAN);

    bend(aHeld,now,W,C); bend(aOld,W,R,C); bend(aNew,R,end,C); bend(aWin,origin,origin+SPAN,CO);
    turn(hPlay,now); turn(hWrite,W); label(tPlay,now,R0+32); label(tWrite,W,R0-32);
    const first=Math.min(T-R,SIZE-mod(R)), two=T-R-first;
    text(mid1, done ? (two?"two pieces":"one piece") : "not yet written");
    text(mid2, `play at ${(mod(now)/SIZE).toFixed(2)} s`);

    const at=b=>group(Math.floor(mod(b)/4)*4);
    [at(now), at(W), done?at(R):"…", done?at(T):"…", done?group(T-R):"…", !done?"…": two ? `two pieces: ${group(first)} + ${group(two)}` : "one piece"]
      .forEach((v,n)=>text(rows[n],v));
    reset.classList.toggle("changed", free||k!==1||gap.input.value!=="10"||when.input.value!=="8"||box.checked);   /* lit while there is something to put back */
    const late=ms(R-nextFlip);
    html(note,(low?"<b>Low-latency case.</b> ":"<b>High-latency case.</b> ")+
      (late===0 ? "The new sound starts exactly as the next picture appears."
                : `The new sound starts <b>${Math.abs(late)} ms ${late>0?"after":"before"}</b> the next picture appears.`)+
      (bug&&low ? " The extra delay is the time that had already passed in this frame." : ""));
  }

  const st=stepbar(stage, FRAMES, i=>{ k=i+1; if(!free) t=moment(); draw(); });
  const goTo=to=>{                                     /* any time, forwards or backwards: the 60 frames join end to end */
    const all=FRAMES*F; t=F+(((to-F)%all)+all)%all;
    const f=Math.floor(t/F);
    if(f!==k) st.set(f-1); else draw();
  };
  const tick=ts=>{
    if(!playing || !seen) return;
    if(!last) last=ts;
    if(ts-last>=30){                                     /* about thirty redraws a second are enough */
      const step=Math.min(ts-last,100)*RATE/1000/SLOW; last=ts;
      goTo(t+step);
    }
    requestAnimationFrame(tick);
  };
  const run=on=>{ playing=on; last=0; if(on) free=true; text(play,on?"❚❚ Pause":"▶ Play"); if(on) requestAnimationFrame(tick); };
  play.onclick=()=>run(!playing);                        /* pausing leaves the cursors where they are */
  reset.onclick=()=>{ run(false); free=false; gap.input.value=10; when.input.value=8; box.checked=false; st.set(0); };
  stage.lastElementChild.addEventListener("click", e=>{ if(e.target.closest("button")){ run(false); free=false; t=moment(); draw(); } });
  new IntersectionObserver(es=>{ const v=es[es.length-1].isIntersecting; if(v!==seen){ seen=v; last=0; if(v&&playing) requestAnimationFrame(tick); } }).observe(host);
  [gap.input, when.input, box].forEach(x=>x.addEventListener("input", ()=>{ if(!free) t=moment(); draw(); }));
  box.addEventListener("change", ()=>{ if(!free) t=moment(); draw(); });
  /* dragging: the bar is pulled along like a strip of paper (leftwards goes forward), the ring is turned (clockwise goes forward) */
  const grab=(e0,measure)=>{
    let drag=null, due=0, waiting=false;
    const move=()=>{ waiting=false; const d=due; due=0; if(d){ free=true; goTo(t+d); } };
    e0.addEventListener("pointerdown", e=>{ if(e.button) return; run(false);
      drag={id:e.pointerId, at:measure.from(e), x:e.clientX, y:e.clientY, far:false}; e0.setPointerCapture(e.pointerId); e0.classList.add("held"); e.preventDefault(); });
    e0.addEventListener("pointermove", e=>{ if(!drag||e.pointerId!==drag.id) return;
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>3) drag.far=true;
      if(!drag.far) return;
      const at=measure.from(e); due+=measure.bytes(drag.at,at); drag.at=at;
      if(!waiting){ waiting=true; requestAnimationFrame(move); } });            /* at most one redraw a screen frame */
    const drop=e=>{ if(!drag||e.pointerId!==drag.id) return; drag=null; e0.classList.remove("held"); };
    e0.addEventListener("pointerup", e=>{ if(drag && e.pointerId===drag.id && !drag.far){ const d=measure.jump(e); if(d){ free=true; goTo(t+d); } } drop(e); }); e0.addEventListener("pointercancel", drop);
  };
  grab(view, { from:e=>e.clientX, bytes:(a,b)=>(a-b)*SPAN/view.clientWidth,
    jump:e=>{ const r=view.getBoundingClientRect(); return (e.clientX-r.left)/r.width*SPAN-F; } });   /* the play cursor stands one frame in */
  grab(wheel, { from:e=>{ const r=wheel.getBoundingClientRect(); return Math.atan2(e.clientX-r.left-r.width/2, r.top+r.height/2-e.clientY); },
    bytes:(a,b)=>{ let d=b-a; if(d>Math.PI) d-=2*Math.PI; else if(d<-Math.PI) d+=2*Math.PI; return d/(2*Math.PI)*SIZE; },
    jump:e=>{ const r=wheel.getBoundingClientRect(), x=e.clientX-r.left-r.width/2, y=r.top+r.height/2-e.clientY, out=Math.hypot(x,y)*260/r.width;
      if(out<60||out>125) return 0;                        /* the middle holds only the captions */
      let d=Math.atan2(x,y)/(2*Math.PI)*SIZE-mod(t); d=((d%SIZE)+SIZE)%SIZE; return d>SIZE/2?d-SIZE:d; } });
}

/* ======== 7. the whole shape: one frame, who does what and on which thread ======== */
function vizMap(host){
  const stage=frame(host, "One frame on day 25 and on day 664",
    "Pick a day, then step through one trip round the loop, or tap a row. The first two columns are one thread.");
  const link=(href,text)=>`<a href="${href}">${text}</a>`;
  const DAYS={
    25:[
      {name:"once, at start", code:"Win32State.GameMemoryBlock = VirtualAlloc(BaseAddress, (size_t)Win32State.TotalSize, …);",
       p:["window, back buffer, sound buffer","one block of memory"], g:["",""], w:["",""],
       say:"The platform layer makes the window and the two output buffers, and gets all of the game’s memory in one call.",
       more:[link("#s-window","the window"), link("#s-bitmap","the bitmap"), link("index.html","Memory page")]},
      {name:"input", code:"Win32ProcessPendingMessages(&Win32State, NewKeyboardController);\nXInputGetState(ControllerIndex, &ControllerState)",
       p:["reads messages, mouse, pads","writes game_input"], g:["",""], w:["",""],
       say:"Everything about keys and sticks is turned into one structure with no Windows types in it.",
       more:[link("#s-pad","the gamepad"), link("#s-split","how input is compared")]},
      {name:"update and draw", code:"Game.UpdateAndRender(&Thread, &GameMemory, NewInput, &Buffer);",
       p:["calls the game",""], g:["moves things","writes pixels"], w:["",""],
       say:"The game gets its memory, the input and a buffer of pixels, and writes into the buffer itself. <code>Thread</code> is a placeholder structure: there is only one thread.",
       more:[link("#s-split","the split"), link("#s-reload","reloading this function"), link("simd.html","SIMD page: the pixel loop")]},
      {name:"sound", code:"Game.GetSoundSamples(&Thread, &GameMemory, &SoundBuffer);\nWin32FillSoundBuffer(&SoundOutput, ByteToLock, BytesToWrite, &SoundBuffer);",
       p:["asks for samples","copies them to DirectSound"], g:["","writes samples"], w:["",""],
       say:"The platform layer works out how many samples are needed, the game produces them, and the platform layer copies them into the ring buffer.",
       more:[link("#s-sound","the sound buffer"), link("#s-sync","timing the sound")]},
      {name:"wait", code:"Sleep(SleepMS);",
       p:["sleeps, then spins",""], g:["",""], w:["",""],
       say:"The program waits until the time set for the frame has passed.",
       more:[link("#s-steady","a steady frame")]},
      {name:"show", code:"Win32DisplayBufferInWindow(&GlobalBackbuffer, DeviceContext, …);",
       p:["StretchDIBits to the window",""], g:["",""], w:["",""],
       say:"The finished pixels are copied to the window. Then the loop starts again.",
       more:[link("#s-bitmap","the bitmap")]}
    ],
    664:[
      {name:"once, at start", code:"Win32MakeQueue(&HighPriorityQueue, ArrayCount(HighPriStartups), HighPriStartups);\nWin32MakeQueue(&LowPriorityQueue, ArrayCount(LowPriStartups), LowPriStartups);",
       p:["window, sound buffer","loads the renderer DLL"], g:["",""], w:["started: 6 high priority,","2 low priority"],
       say:"Eight worker threads are started once and then wait for jobs. The game is handed the two queues and a table of platform functions, and asks for memory through that table.",
       more:[link("threads.html","Threads page: the queue"), link("index.html","Memory page: the arena")]},
      {name:"frame begins", code:"Frame = RendererFunctions.BeginFrame(Renderer, Dimension, RenderDim, DrawRegion);",
       p:["gets an empty command list","from the renderer"], g:["",""], w:["",""],
       say:"The renderer is a second DLL. It provides the list that the game will fill.",
       more:[link("gpu.html","GPU page: the renderer on its own")]},
      {name:"input", code:"Win32ProcessPendingMessages(…);\nXInputGetState(ControllerIndex, &ControllerState)",
       p:["reads messages, mouse, pads","writes game_input"], g:["",""], w:["",""],
       say:"The same job as on day 25.",
       more:[link("#s-pad","the gamepad")]},
      {name:"update and draw", code:"Game.UpdateAndRender(&GameMemory, NewInput, Frame);",
       p:["calls the game",""], g:["moves things","writes render commands"], w:["lighting jobs (high),","asset loads (low)"],
       say:"The game no longer writes pixels; it lists what is to be drawn. It splits the lighting into jobs and waits for them, taking jobs itself while it waits. Loading art is queued at low priority, and the frame does not wait for it.",
       more:[link("threads.html#late","Threads page: the lighting threads"), link("simd.html","SIMD page: the ray caster"), link("gpu.html","GPU page: render commands")]},
      {name:"sound", code:"Game.GetSoundSamples(&GameMemory, &SoundBuffer);\nWin32FillSoundBuffer(&SoundOutput, ByteToLock, BytesToWrite, &SoundBuffer);",
       p:["asks for samples","copies them to DirectSound"], g:["mixes","writes samples"], w:["",""],
       say:"Still on the main thread: there is no audio thread. The game mixes its playing sounds when asked.",
       more:[link("#s-sync","timing the sound"), link("simd.html","SIMD page: the sound mixer")]},
      {name:"show", code:"RendererFunctions.EndFrame(Renderer, Frame);",
       p:["has the renderer draw","the list with OpenGL"], g:["",""], w:["",""],
       say:"The graphics card draws the picture. The code that waited for the end of the frame time is switched off in this snapshot.",
       more:[link("gpu.html","GPU page"), link("gpu_inside.html","inside the graphics card")]}
    ]
  };
  const pick=el("div","vbar pfg-pick");
  const code=el("div","vcode"), head=el("div","pfg-row pfg-head"), rows=el("div","pfg-rows"), say=el("div","vsay");
  ["platform layer","game","worker threads"].forEach(t=>head.append(el("span","",t)));
  stage.append(pick, code, head, rows, say);
  let day=25, at=0, st;
  const cell=(t,label)=>{ const d=el("span","pfg-cell"+(t[0]||t[1]?"":" none")); d.dataset.who=label;
    t.forEach(line=>d.append(el("span","", line.replace(/(game_input|StretchDIBits)/g,"<code>$1</code>")))); return d; };
  function build(){
    rows.textContent="";
    DAYS[day].forEach((s,i)=>{
      const r=el("button","pfg-row"); r.type="button";
      r.append(el("b","",s.name), cell(s.p,"platform"), cell(s.g,"game"), cell(s.w,"workers"));
      r.onclick=()=>st.set(i); rows.append(r);
    });
  }
  const show=i=>{ at=i; const s=DAYS[day][i]; host.dataset.day=day;
    code.textContent=s.code;
    say.innerHTML=s.say+` <span class="pfg-more">More: ${s.more.join(" · ")}</span>`;
    [...rows.children].forEach((r,n)=>{ r.classList.toggle("on",n===i); r.setAttribute("aria-pressed",n===i); });
  };
  const btns=[[25,"day 25"],[664,"day 664"]].map(([d,t])=>{ const b=el("button","",t); b.type="button"; pick.append(b);
    b.onclick=()=>{ day=d; mark(); build(); st.set(0); }; return [b,d]; });
  const mark=()=>btns.forEach(([b,d])=>{ b.classList.toggle("primary",d===day); b.setAttribute("aria-pressed",d===day); });
  mark(); build();
  st=stepbar(host, 6, show);
  holdHeight(host,[code,say,rows], 12, k=>{ const d=k<6?25:664; if(d!==day){ day=d; mark(); build(); } st.set(k%6); },
    ()=>(day===25?0:6)+at);
}

/* ======== names in the diagrams and the running text open the same boxes as in the listings ======== */
/* DIAG (defs_uses_platform.js): per day, what a name in that day's code is */
function linkNames(root, day){
  const D=window.DEFS||{}, M=(window.DIAG&&DIAG[day])||{};
  const walk=document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes=[]; let n;
  while((n=walk.nextNode())) if(!n.parentElement.closest(".sym")) nodes.push(n);
  for(const t of nodes){
    const s=t.data, re=/\/\/.*|[A-Za-z_]\w*/g, parts=[]; let m, last=0;
    while((m=re.exec(s))){
      const name=m[0]; if(name[0]==="/") continue;
      const has=k=>Object.prototype.hasOwnProperty.call(D,k);
      let key=Object.prototype.hasOwnProperty.call(M,name) ? M[name] : null, v="";
      if(key && key[0]==="="){ key=key.slice(1); v=name; }
      if(!key || !has(key)){ key=has(name) && versionOf(name, day) ? name : null; v=""; }
      if(!key) continue;
      const span=el("span","sym"); span.textContent=name; span.dataset.n=key; if(v) span.dataset.v=v;
      parts.push(s.slice(last, m.index), span); last=re.lastIndex;
    }
    if(!parts.length) continue;
    parts.push(s.slice(last)); t.replaceWith(...parts);
  }
}
const CODE=".vcode, .viz code";
function linkViz(host){
  const day=()=>+host.dataset.day;
  const run=list=>list.forEach(c=>linkNames(c, day()));
  const watch=new MutationObserver(records=>{
    const found=new Set();
    for(const r of records){
      const t=r.target.closest && r.target.closest(CODE); if(t) found.add(t);
      r.addedNodes.forEach(a=>{ if(a.nodeType===1){ if(a.matches(CODE)) found.add(a); a.querySelectorAll(CODE).forEach(c=>found.add(c)); } });
    }
    if(!found.size) return;
    run(found); watch.takeRecords();                    /* our own spans are not news */
  });
  run(host.querySelectorAll(CODE));
  watch.observe(host, {childList:true, subtree:true});
}

const make={map:vizMap, buffer:vizBuffer, memwin:vizMemory, sound:vizSound, frame:vizFrame, reload:vizReload, loop:vizLoop};
/* the day whose code each diagram shows */
const DAYS_OF={map:25, buffer:4, memwin:4, sound:24, frame:14, reload:22, loop:25};
document.querySelectorAll("[data-viz]").forEach(h=>{ const n=h.dataset.viz, f=make[n]; if(!f) return; h.dataset.day=DAYS_OF[n]; f(h); if(n==="memwin") artCredit(h,"Hero art"); linkViz(h); });
/* names in the running text that the page script did not know */
document.querySelectorAll("#article p code, #article li code, #article td code, #article dd code").forEach(c=>{
  if(c.closest("pre, .viz") || c.querySelector(".sym")) return;
  linkNames(c, "text"); if(c.querySelector(".sym")){ c.classList.add("symhost"); c.dataset.day=9999; }
});
})();
