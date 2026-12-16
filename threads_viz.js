/* Interactive threading diagrams. Every value shown is computed here, not typed in. */
(function(){
"use strict";
const el = (tag, cls, html) => { const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e; };
const num = (v, cls) => ({t:String(v), cls:cls||""});
/* names in the diagrams get the same hover box as in the code blocks */
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const known = (n, day) => window.DEFS && DEFS[n] && DEFS[n].versions.some(v=>v.day<=day);
const strict = n => /_|.[A-Z]/.test(n);   /* lane labels are English: only CamelCase or snake_case names */
const ids = (h, day, only) => h.replace(/(?<![A-Za-z0-9_&#])([A-Za-z_]\w*)(?![A-Za-z0-9_;])/g, (m,n)=> (!only || only(n)) && known(n, day) ? `<span class="sym" data-n="${n}">${n}</span>` : m);
const codeLine = (text, day) => text.split("\n").map(l=>{ const c=l.indexOf("//"); return c<0 ? ids(esc(l), day) : ids(esc(l.slice(0,c)), day)+esc(l.slice(c)); }).join("\n");
const codeTags = (html, day) => html.replace(/<code>([^<]*)<\/code>/g, (m,c)=>`<code class="symhost" data-day="${day}">${ids(c, day)}</code>`);
function rowEl(r, day){
  const row = el("div","vrow"+(r.fresh?" fresh":""));
  row.appendChild(el("div","vname", r.name));
  const lanes = el("div","vlanes n"+r.cells.length);
  r.cells.forEach(c=>{
    const d = el("div","lane "+(c.cls||""), c.html!==undefined ? c.html : `<span>${day ? ids(esc(c.t), day, strict) : esc(c.t)}</span>`);
    if(c.bg) d.style.background=c.bg;
    lanes.appendChild(d);
  });
  row.appendChild(lanes);
  return row;
}
function header(labels){ return {name:"", cells:labels.map(t=>({t, cls:"head"}))}; }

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

function stepper(host, title, steps, day){
  host.classList.add("viz"); host.dataset.day = day;
  const head = el("div","vtitle", title);
  const stage = el("div","vstage");
  const code = el("div","vcode"), say = el("div","vsay"), rows = el("div","vrows");
  stage.append(code, rows, say);
  const bar = el("div","vbar");
  const back = el("button","", "‹ Back"), next = el("button","primary","Next ›"), pos = el("span","vpos");
  bar.append(back,next,pos);
  host.append(head, stage, bar);
  let i=0;
  function draw(){
    const s=steps[i];
    code.innerHTML=codeLine(s.code, day); say.innerHTML=codeTags(s.say, day);
    rows.replaceChildren(...s.rows.map(r=>rowEl(r, day)));
    pos.textContent=`step ${i+1} of ${steps.length}`;
    back.disabled = i===0; next.disabled = i===steps.length-1;
  }
  back.onclick=()=>{ if(i>0){i--;draw();} };
  next.onclick=()=>{ if(i<steps.length-1){i++;draw();} };
  draw();
  holdHeight(host, [code, rows, say], steps.length, k=>{ i=k; draw(); }, ()=>i);
}

/* ======== 1. the day 123 race: two threads read the same counter ======== */
function vizRace(host){
  const A="#d9622b", B="#2f5fb0";
  const entries=(done,count)=>({name:"entries", cells:[0,1,2,3].map(k=>{ const n=done[k]||0; return num(n===0?"entry "+k+": todo":n===1?"entry "+k+": done":"entry "+k+": done ×"+n, n===0?"off":n===1?"on":"hot"); }).concat(count===4?[num("entry 4: not written","hot")]:[])});
  const shared=(v,cls)=>({name:"NextEntryToDo", cells:[num(v,cls||"")]});
  const th=(a,b)=>({name:"A | B", cells:[{t:a, cls:"swatch", bg:A},{t:b, cls:"swatch", bg:B}]});
  stepper(host, "Two threads take work with “NextEntryToDo++”  (the day 123 code, four entries)", [
    {code:"int EntryIndex = NextEntryToDo++;   // looks like one step", say:"It looks like one step, but it is three: <b>read</b> the counter, <b>add one</b>, <b>write</b> it back. Even when the compiler makes it a single instruction, nothing stops another core from reading between the read and the write.", rows:[shared(0), th("idle","idle"), entries({})]},
    {code:"A:  temp = NextEntryToDo;   // reads 0", say:"Thread A reads the counter. It holds <b>0</b>.", rows:[shared(0), th("holds 0","idle"), entries({})]},
    {code:"B:  temp = NextEntryToDo;   // also reads 0", say:"Before A writes anything back, thread B reads the counter too. It also holds <b>0</b>.", rows:[shared(0,"hot"), th("holds 0","holds 0"), entries({})]},
    {code:"A:  NextEntryToDo = temp + 1;   B:  NextEntryToDo = temp + 1;", say:"Both write back <b>1</b>. One increment is lost, and both use the old value 0 as their index.", rows:[shared(1,"hot"), th("takes entry 0","takes entry 0"), entries({})]},
    {code:"// both threads run entry 0", say:"Entry 0 is done twice. In the real code the day 123 file carries Casey’s own warning above that line: <i>“This line is not interlocked, so two threads could see the same value.”</i>", rows:[shared(1), th("did 0","did 0"), entries({0:2})]},
    {code:"int EntryIndex = InterlockedIncrement((LONG volatile *)&NextEntryToDo) - 1;", say:"Day 124 makes the increment one indivisible step. <code>InterlockedIncrement</code> returns the value <i>after</i> adding, so the code subtracts 1. Whoever gets there first gets 0, the other gets 1.", rows:[shared(2), th("takes entry 0","takes entry 1"), entries({0:1,1:1})]},
    {code:"if(NextEntryToDo < EntryCount)   // A and B both see 3 < 4\n{\n    int EntryIndex = InterlockedIncrement((LONG volatile *)&NextEntryToDo) - 1;", say:"The day 124 code still has a gap: the <b>check</b> and the increment are separate. With one entry left, A and B can both pass the check before either increments. A gets 3; B gets <b>4</b>, an entry that has not been written. A viewer reported this on the forum and Casey agreed. Day 126 replaces it with a compare-exchange on the read index.", rows:[shared(5,"hot"), th("takes entry 3","takes entry 4"), entries({0:1,1:1,2:1},4)]}
  ], 124);
}

/* ======== 2. ticket mutex ======== */
function vizTicket(host){
  const names=["A","B","C"];
  const state=(ticket, serving, mine, where)=>[
    {name:"Ticket", cells:[num(ticket)]}, {name:"Serving", cells:[num(serving,"hot")]},
    {name:"threads", cells:names.map((n,k)=>{
      const w=where[k]; const cls = w==="in" ? "on" : (w==="wait"||w==="check") ? "" : "off";
      const label = w==="idle" ? n+": —" : w==="done" ? n+": done" : `${n}: ticket ${mine[k]}` + (w==="in"?" → inside":w==="check"?" → checking":" → waiting");
      return {t:label, cls};
    })}
  ];
  stepper(host, "Ticket mutex: a deli counter for a small piece of code  (the day 664 code)", [
    {code:"struct ticket_mutex { u64 volatile Ticket; u64 volatile Serving; };", say:"Two counters, both starting at 0. <b>Ticket</b> is the next number to hand out. <b>Serving</b> is the number allowed in.", rows:state(0,0,[],["idle","idle","idle"])},
    {code:"u64 Ticket = AtomicAddU64(&Mutex->Ticket, 1);   // A", say:"Thread A takes a ticket with one atomic add. <code>AtomicAddU64</code> returns the value <i>before</i> the add, so A gets <b>0</b> and the counter becomes 1.", rows:state(1,0,[0],["check","idle","idle"])},
    {code:"while(Ticket != Mutex->Serving) {_mm_pause();}   // A", say:"A compares its ticket with Serving. Both are 0, so the loop ends at once and A is inside.", rows:state(1,0,[0],["in","idle","idle"])},
    {code:"u64 Ticket = AtomicAddU64(&Mutex->Ticket, 1);   // B, then C", say:"B and C arrive while A is inside, at almost the same moment. The atomic add guarantees they get <b>different</b> numbers, 1 and 2. Both spin in the loop, because Serving is still 0.", rows:state(3,0,[0,1,2],["in","wait","wait"])},
    {code:"AtomicAddU64(&Mutex->Serving, 1);   // A leaves", say:"A finishes and raises Serving to 1. Only B’s ticket matches, so B goes in; C keeps spinning.", rows:state(3,1,[0,1,2],["done","in","wait"])},
    {code:"AtomicAddU64(&Mutex->Serving, 1);   // B leaves", say:"Serving becomes 2 and C goes in. Threads enter in the order they took tickets: <b>first come, first served</b>, which a lock that just retries setting a flag does not guarantee. The cost: a waiting thread keeps its core busy.", rows:state(3,2,[0,1,2],["done","done","in"])}
  ], 664);
}

/* ======== 3. false sharing ======== */
function vizCache(host){
  const slot=(t,cls)=>({t, cls:cls||""});
  const H=header(["Works[0]  (one thread)","Works[1]  (another thread)"]);
  const line=(a,b,cls)=>({name:"cache line", cells:[slot(a,cls),slot(b,cls)]});
  stepper(host, "Why lighting_work was padded to 64 bytes  (day 431)", [
    {code:"struct lighting_work { lighting_solution *Solution; u32 FirstSamplePointIndex, OnePastLastSamplePointIndex;\n                       u32x TotalCastsInitiated, TotalPartitionsTested, …; };   // under 64 bytes", say:"Day 431 moves the counters from the shared <code>lighting_solution</code> into each work item, “to avoid bouncing cache lines around” (8:05). Now no two threads write the same variable. But each item is smaller than 64 bytes, so neighbouring items can share one <b>cache line</b>, and the processor moves memory between cores one whole line at a time.", rows:[H, line("counters","counters","hot"), {name:"held by", cells:[slot("—","off"),slot("—","off")]}]},
    {code:"++Work->TotalCastsInitiated;   // the thread working on Works[0]", say:"One core writes a counter in its item. To write, it must hold the whole line.", rows:[H, line("counters","counters","hot"), {name:"held by", cells:[slot("core running Works[0]","on"),slot("","off")]}]},
    {code:"++Work->TotalCastsInitiated;   // the thread working on Works[1]", say:"Another core writes a <i>different</i> variable in the neighbouring item. It is in the same line, so the line has to move to that core first, and back again on the next write. The threads never touch each other’s data and still fight over it. This is <b>false sharing</b>.", rows:[H, line("counters","counters","hot"), {name:"held by", cells:[slot("","off"),slot("core running Works[1]","on")]}]},
    {code:"Solution->Works = PushArray(Arena, Solution->MaxWorkCount, lighting_work, Align(64, true));", say:"Casey aligns the work array to 64 bytes (16:52, 24:15), but the tests are still slow (31:21). The start of the array is aligned; the items after it are not, because each is smaller than 64 bytes.", rows:[H, line("counters","counters","hot"), {name:"held by", cells:[slot("moves back and forth","hot"),slot("moves back and forth","hot")]}]},
    {code:"Assert(((memory_index)Work & 63) == 0);   // 32:22, fires at 33:17\nu8 BigPad[32];                            // 34:01: lighting_work is now 64 bytes", say:"He asserts that every item starts on a 64-byte boundary, and the assertion fires. Padding the struct to 64 bytes gives each item a line of its own, and the game runs at full speed again (34:40). The compile-time size check <code>CTAssert(sizeof(lighting_work) == 64)</code> in the day 664 code was added later, on day 593.", rows:[H, {name:"cache line", cells:[slot("Works[0] + pad","on"),slot("Works[1] + pad","on")]}, {name:"held by", cells:[slot("core running Works[0]","on"),slot("core running Works[1]","on")]}]}
  ], 431);
}

/* ======== 4. the work queue, live ========
   A step model of the day 664 code: Win32AddEntry, Win32DoNextWorkQueueEntry, Win32CompleteAllWork,
   ThreadProc and the semaphore made by Win32MakeQueue (initial count 0, maximum = thread count). */
function vizQueue(host){
  host.classList.add("viz"); host.dataset.day = 664;
  host.append(el("div","vtitle","The work queue: a ring of jobs, a semaphore, and a few threads"));
  const ctl=el("div","vmodes");
  ctl.innerHTML=`<button type="button" data-a="add">Add 5 jobs</button><button type="button" data-a="back">‹ Back</button><button type="button" data-a="tick">Step</button><button type="button" data-a="play">▶ Play</button><label>worker threads <input type="range" min="1" max="6" step="1" value="3"> <b class="wn">3</b></label><button type="button" data-a="reset">Reset</button>`;
  const stage=el("div","vstage"), rows=el("div","vrows"), say=el("div","vsay");
  stage.append(el("div","vcode",ids(esc("add (main thread only): fill entry, ++CompletionGoal, move write index, release semaphore\ntake (any thread): compare-exchange on the read index, copy the entry out, run it, ++CompletionCount"), 664, strict)), rows, say);
  host.append(ctl, stage);
  const SLOTS=8, BATCH=5;
  let S, timer=null, nextId=1, seed=7;
  const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const wn=ctl.querySelector(".wn"), slider=ctl.querySelector("input");
  const backBtn=ctl.querySelector('[data-a=back]'), addBtn=ctl.querySelector('[data-a=add]'), playBtn=ctl.querySelector('[data-a=play]');
  const nm=a=>a.main?"main thread":"thread "+a.i;
  /* every Add and Step first saves the whole state, so Back can restore it exactly */
  let hist=[];
  const save=()=>hist.push(JSON.stringify({S, seed, nextId}));
  const stateKey=()=>JSON.stringify({S:{...S, msg:""}, seed, nextId});
  function back(){ if(!hist.length) return; const o=JSON.parse(hist.pop()); S=o.S; seed=o.seed; nextId=o.nextId; draw(); }
  function reset(){
    const n=+slider.value;
    S={slots:Array(SLOTS).fill(null), W:0, R:0, goal:0, count:0, sem:0, max:n,
       main:{main:true, st:"game", job:0, left:0},
       workers:Array.from({length:n},(_,i)=>({i, st:"sleep", job:0, left:0})),
       msg:`Queue empty. The ${n} worker thread${n>1?"s are":" is"} asleep in <code>WaitForSingleObjectEx</code>; the semaphore count is 0. The real queues hold 256 entries and have 6 or 2 threads; this one holds ${SLOTS}. Press “Add ${BATCH} jobs”.`};
    nextId=1; seed=7; hist=[]; stop(); draw();
  }
  function stop(){ if(timer){ clearInterval(timer); timer=null; } playBtn.textContent="▶ Play"; }
  function add(){
    if(S.main.st!=="game") return;
    save();
    const first=nextId; let lost=0, wrote=0, full=false;
    for(let k=0;k<BATCH;k++){
      const nw=(S.W+1)%SLOTS;
      if(nw===S.R){ full=true; break; }
      S.slots[S.W]=nextId++; S.goal++; S.W=nw; wrote++;
      if(S.sem<S.max) S.sem++; else lost++;
    }
    let m = `The main thread adds jobs ${first}–${nextId-1}. For each: fill the entry, raise <b>CompletionGoal</b> (now ${S.goal}), barrier, move the write index, <code>ReleaseSemaphore(…, 1, 0)</code>.`;
    if(lost) m += ` The semaphore’s maximum is the thread count, ${S.max}, so the last ${lost===1?"release":lost+" releases"} failed and changed nothing; the code ignores the result.`;
    if(full) m += ` The ring is full: the real code would stop at <code>Assert(NewNextEntryToWrite != NextEntryToRead)</code>.`;
    m += ` Then it calls <code>CompleteAllWork</code> and helps, as the lighting code does.`;
    S.main.st="look"; S.msg=m; draw();
  }
  function claim(a, notes){
    const idx=S.R; S.R=(S.R+1)%SLOTS;
    a.job=S.slots[idx]; S.slots[idx]=null; a.st="run"; a.left=2+Math.floor(rnd()*4);
    notes.push(`${nm(a)}: compare-exchange moves the read index from ${idx} to ${S.R}; it copies job ${a.job} out and runs it`);
  }
  function tick(){
    save(); const before=stateKey();
    const notes=[], all=[S.main,...S.workers];
    // jobs in progress
    all.forEach(a=>{ if(a.st!=="run") return; if(--a.left>0) return;
      S.count++; notes.push(`${nm(a)} finishes job ${a.job}; <code>InterlockedIncrement</code> makes CompletionCount ${S.count}`);
      a.st="look"; a.job=0; a.fresh=true; });
    // sleepers pass the wait while the count allows
    S.workers.forEach(a=>{ if(a.st!=="sleep" || S.sem===0) return;
      S.sem--; a.st="look"; a.fresh=true; notes.push(`thread ${a.i} wakes; the semaphore count drops to ${S.sem}`); });
    // threads that were already looking
    const lookers=all.filter(a=>a.st==="look" && !a.fresh);
    let raced=false;
    lookers.forEach((a,k)=>{
      if(a.fresh) return;
      if(S.R!==S.W){
        const b=lookers[k+1];
        if(!raced && b && rnd()<0.35){
          raced=true; const was=S.R; claim(a, notes);
          notes.push(`${nm(b)} had also read ${was}; its compare-exchange finds ${S.R} and fails, so it tries again next step without sleeping`);
          b.fresh=true; return;
        }
        claim(a, notes); return;
      }
      if(a.main){
        if(S.count===S.goal){
          notes.push(`main thread: CompletionCount equals CompletionGoal, so <code>CompleteAllWork</code> sets both to 0 and returns`);
          S.goal=0; S.count=0; a.st="game";
        } else notes.push(`main thread: nothing left to take; it keeps looping until CompletionCount reaches ${S.goal}`);
      } else if(S.sem>0){
        S.sem--; notes.push(`thread ${a.i} finds no work and waits, but a release is left over: it passes at once (count now ${S.sem}) and looks again`);
      } else { a.st="sleep"; notes.push(`thread ${a.i} finds no work and goes to sleep in <code>WaitForSingleObjectEx</code>`); }
    });
    all.forEach(a=>a.fresh=false);
    const quiet = S.main.st==="game" && S.workers.every(a=>a.st==="sleep");
    S.msg = notes.length ? notes.join(".<br>")+"." : quiet ? "Nothing happens: the queue is empty and the worker threads are asleep." : "The jobs keep running; nothing else changes in this step.";
    if(!notes.length && quiet) stop();
    if(stateKey()===before) hist.pop();   /* a step that changed nothing is not kept */
    draw();
  }
  function draw(){
    wn.textContent=slider.value;
    addBtn.disabled = S.main.st!=="game";
    backBtn.disabled = !hist.length;
    addBtn.title = addBtn.disabled ? "The main thread is inside CompleteAllWork until this batch is done" : "";
    const hdr={name:"ring slot", cells:Array.from({length:SLOTS},(_,k)=>({t:String(k), cls:"head"}))};
    const ptr={name:"indices", cells:Array.from({length:SLOTS},(_,k)=>({t:(k===S.R&&k===S.W)?"R = W":k===S.R?"R ▸ read":k===S.W?"W ▸ write":"", cls:"head"}))};
    const ring={name:"entries", cells:S.slots.map(j=> j ? {t:"job "+j, cls:"on"} : {t:"free", cls:"off"})};
    const ctr={name:"counters", cells:[num("CompletionGoal = "+S.goal), num("CompletionCount = "+S.count), num(`semaphore = ${S.sem} (max ${S.max})`, S.sem?"hot":"")]};
    const run=a=>({t:`running job ${a.job}  (${a.left} left)`, cls:"hot"});
    const m=S.main;
    const mrow={name:"main thread", cells:[ m.st==="run" ? run(m) : m.st==="look" ? {t:"in CompleteAllWork, taking work", cls:"on"} : {t:"game code", cls:"off"} ]};
    const wrows=S.workers.map(a=>({name:"thread "+a.i, cells:[ a.st==="run" ? run(a) : a.st==="look" ? {t:"awake, looking for work", cls:"on"} : {t:"asleep in WaitForSingleObjectEx", cls:"off"} ]}));
    rows.replaceChildren(...[hdr,ptr,ring,ctr,mrow,...wrows].map(r=>rowEl(r, 664)));
    say.innerHTML=codeTags(S.msg, 664);
  }
  ctl.addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b || b.disabled) return;
    const a=b.dataset.a;
    if(a==="add") add();
    else if(a==="back"){ stop(); back(); }
    else if(a==="tick"){ stop(); tick(); }
    else if(a==="reset") reset();
    else if(a==="play"){ if(timer) stop(); else { b.textContent="❚❚ Pause"; timer=setInterval(tick,900); tick(); } }
  });
  slider.oninput=()=>{ reset(); S.msg = `Threads are made once, by <code>Win32MakeQueue</code>, and the semaphore’s maximum is set to their number, so changing it starts over. ` + S.msg; draw(); };
  reset();
}

/* ======== 5. the MXCSR register as SetDefaultFPBehavior changes it (day 607) ======== */
function vizMxcsr(host){
  host.classList.add("viz"); host.dataset.day = 664;
  host.append(el("div","vtitle","The floating-point control register, bit by bit (SetDefaultFPBehavior, day 607)"));
  const ctl=el("div","vmodes");
  ctl.innerHTML=`<button type="button" data-m="before">value at reset</button><button type="button" data-m="after">after SetDefaultFPBehavior</button>`;
  const stage=el("div","vstage"), code=el("div","vcode"), rows=el("div","vrows"), say=el("div","vsay");
  stage.append(code, rows, say); host.append(ctl, stage);
  /* names from the compiler headers (xmmintrin.h, pmmintrin.h): bit number, short name, what the header calls it */
  const BITS=[[15,"FTZ","flush to zero"],[14,"RC","rounding"],[13,"RC","rounding"],[12,"PM","mask: inexact"],[11,"UM","mask: underflow"],[10,"OM","mask: overflow"],[9,"ZM","mask: divide by zero"],[8,"DM","mask: denormal"],[7,"IM","mask: invalid"],[6,"DAZ","denormals are zero"],[5,"PE","flag: inexact"],[4,"UE","flag: underflow"],[3,"OE","flag: overflow"],[2,"ZE","flag: divide by zero"],[1,"DE","flag: denormal"],[0,"IE","flag: invalid"]];
  /* the same defines as in the code */
  const D={FLUSH_TO_ZERO_BIT:1<<15, PRECISION_MASK:1<<12, UNDERFLOW_MASK:1<<11, OVERFLOW_MASK:1<<10, DBZ_MASK:1<<9, DENORMAL_OP_MASK:1<<8, INVALID_OP_MASK:1<<7, DENORMALS_ARE_ZERO:1<<6};
  const mask=Object.values(D).reduce((a,b)=>a|b,0), old=0x1F80;
  let mode="before";
  function draw(){
    const val=mode==="before" ? old : ((old & ~mask) | mask);
    rows.replaceChildren(
      rowEl({name:"bit", cells:BITS.map(b=>({t:String(b[0]), cls:"head"}))}),
      rowEl({name:"name", cells:BITS.map(b=>({t:b[1], cls:"head"}))}),
      rowEl({name:"MXCSR", fresh:true, cells:BITS.map(b=>{ const on=(val>>b[0])&1, set=(mask>>b[0])&1; return {t:String(on), cls: set ? (on?"on hot":"off") : (on?"on":"")}; })}),
      rowEl({name:"set by code", cells:BITS.map(b=>({t:(mask>>b[0])&1?"▲":"·", cls:(mask>>b[0])&1?"hot":"empty"}))})
    );
    rows.querySelectorAll(".vrow:nth-child(2) .lane, .vrow:nth-child(3) .lane").forEach((d,k)=>{ d.title=BITS[k%16][1]+": "+BITS[k%16][2]; });
    code.innerHTML=codeLine("unsigned int OldControlBits = _mm_getcsr();\nunsigned int NewControlBits = (OldControlBits & ~FPControlMask) | DesiredBits;\n_mm_setcsr(NewControlBits);", 664);
    say.innerHTML = mode==="before"
      ? `A processor starts with <code>${old.toString(16).toUpperCase()}</code> in this register: the six exception masks set (bits 7 to 12) and everything else zero. The marked bits are the ones <code>SetDefaultFPBehavior</code> will set.`
      : `<code>FPControlMask</code> has eight bits: flush to zero (15), the six exception masks (12 to 7) and denormals are zero (6). <code>DesiredBits</code> is the same value, so all eight are set. The register now holds <code>${val.toString(16).toUpperCase()}</code>. The rounding bits (13, 14) are commented out in the code and keep their value.`;
    [...ctl.querySelectorAll("button")].forEach(b=>b.setAttribute("aria-pressed", b.dataset.m===mode));
  }
  ctl.querySelectorAll("button").forEach(b=>b.onclick=()=>{ mode=b.dataset.m; draw(); });
  draw();
}

const MAP={race:vizRace, ticket:vizTicket, cache:vizCache, queue:vizQueue, mxcsr:vizMxcsr};
document.querySelectorAll("[data-viz]").forEach(h=>MAP[h.dataset.viz](h));
})();
