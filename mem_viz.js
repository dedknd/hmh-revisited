/* Step-through memory diagrams for the Memory page. Offsets and sizes are computed
   here from the same rules as the game code, shrunk so they fit on screen.
   Uses the stepper from simd_viz.js. */
(function(){
"use strict";
const el = (tag, cls, html) => { const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e; };

/* names in a stepper line get the same hover box as in the code blocks */
const wrap = (html, day, names) => {
  const text = html.replace(/<[^>]*>/g, "").replace(/^>|<$/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const use = lineUses(names, text);
  return html.replace(/>[^<]+<|^[^<]+|>[^<]+$/g, run => {
  const c=run.indexOf("//"), code=c<0?run:run.slice(0,c), rest=c<0?"":run.slice(c);
  return code.replace(/(?<![A-Za-z0-9_&#])([A-Za-z_]\w*)(?![A-Za-z0-9_;])|(?<![A-Za-z0-9_&#])([A-Za-z_]\w*)(?=;)/g,
    (m,a,b)=>{ const n=a||b; const d=window.DEFS && DEFS[n];
      const u = use(n);
      if(u !== undefined){ const at = useAttrs(u, n, day); return at ? `<span class="sym"${at}>${n}</span>` : m; }
      if(d && d.versions.some(v=>v.day<=day)) return `<span class="sym" data-n="${n}">${n}</span>`;
      const x = names && Object.prototype.hasOwnProperty.call(names, n) ? names[n] : null;   /* variables and fields */
      if(!x) return m;
      if(typeof x === "string") return `<span class="sym" data-n="${x}">${n}</span>`;
      return DEFS[x.type] ? `<span class="sym" data-n="${x.type}" data-v="${n}">${n}</span>` : m; }) + rest;
  });
};
function stepper(host, title, steps, day=599){
  const names = {...(window.NAMES && NAMES["*"]), ...(window.NAMES && NAMES["viz-"+host.dataset.viz])};
  const uses = window.NAMES && NAMES["viz-"+host.dataset.viz];   /* per use, for the code lines */
  host._wrap = html => wrap(html, day, {...names, "@lines": uses && uses["@lines"]});
  /* the same boxes for names written as code in the explanation under the diagram */
  steps.forEach(s=>{ s.say = s.say.replace(/<code>([^<]*)<\/code>/g, (m,c)=>`<code class="symhost" data-day="${day}">${wrap(">"+c+"<", day, names).slice(1,-1)}</code>`); });
  host.dataset.day = day;
  VIZ.stepper(host, title, steps);
}

/* A block of memory drawn as a bar. segs: {at, n, label, kind}; whatever is not covered is free.
   kinds: perm, temp, free, pad, old, new */
function bar(name, size, segs, note){
  return {name, cells:[], draw(){
    const row = el("div","mrow");
    row.append(el("div","vname",name));
    const right = el("div","mright");
    const b = el("div","mbar");
    let at = 0;
    const gap = to => { if(to>at){ const f=el("div","mseg free"); f.style.flexGrow=to-at; b.append(f); at=to; } };
    for(const s of segs){
      if(!s.n) continue;
      gap(s.at);
      const d = el("div","mseg "+(s.kind||"perm"), `<span>${s.label||""}</span>`);
      d.style.flexGrow = s.n; d.title = `${s.label ? s.label.replace(/<[^>]+>/g,"")+": " : ""}${s.n} at offset ${s.at}`;
      b.append(d); at = s.at + s.n;
    }
    gap(size);
    right.append(b);
    if(note!==undefined) right.append(el("div","mnote",note||"&nbsp;"));
    row.append(right);
    return row;
  }};
}
/* a line of small boxes, for slots and lists */
function slots(name, items, note){
  return {name, cells:[], draw(){
    const row = el("div","mrow");
    row.append(el("div","vname",name));
    const right = el("div","mright");
    const b = el("div","mslots");
    items.forEach(x=>b.append(el("div","mslot "+(x.kind||"free"), x.label)));
    right.append(b);
    if(note!==undefined) right.append(el("div","mnote",note||"&nbsp;"));
    row.append(right);
    return row;
  }};
}

/* ======== 1. push, mark, rewind, clear ======== */
function vizArena(host){
  const SIZE=80;
  const align=(n,a)=>(n+a-1)&~(a-1);
  let used=0, segs=[], temps=0;
  const steps=[];
  const snap=(code, say, extra)=>steps.push(Object.assign({code, say,
    rows:[bar("Arena", SIZE, segs.map(s=>({...s})), `Used = <b>${used}</b> &nbsp; TempCount = <b>${temps}</b>`)]}, extra||{}));
  const push=(label, n, kind)=>{
    const at=align(used,4);                                   /* default alignment is 4 */
    if(at>used) segs.push({at:used, n:at-used, kind:"pad"});
    segs.push({at, n, label, kind}); used=at+n;
    return at;
  };
  snap("memory_arena Arena = {};", "An arena that is all zeros is ready to use. It owns no memory yet; the first push gets a block. (The block here is shown 80 bytes long. The real minimum is 1&nbsp;MB.)");
  push("world", 16);
  snap("world *World = PushStruct(&Arena, world);", "A push returns the current position and moves <code>Used</code> forward by the size asked for. That is the whole allocation: an addition.");
  push("Tiles", 24);
  snap("u32 *Tiles = PushArray(&Arena, 6, u32);", "An array is the same operation with <code>Count × sizeof(type)</code>. It lands right after the previous one.");
  push("Name", 5);
  snap('char *Name = PushStringZ(&Arena, "tree");', "A copied string: four characters and the terminating zero.");
  const keep=used, mark=segs.length; temps=1;
  snap("temporary_memory Temp = BeginTemporaryMemory(&Arena);", `Nothing is allocated. <code>Temp</code> remembers where the arena stands: <code>Used = ${keep}</code>.`);
  const at=push("Scratch", 12, "temp");
  snap("f32 *Scratch = PushArray(Temp.Arena, 3, f32);", `Scratch data goes on the same arena. It starts at ${at}, not ${keep}: the ${at-keep} bytes between are padding so that it begins on a multiple of 4.`);
  push("Sorted", 8, "temp");
  snap("u32 *Sorted = PushArray(Temp.Arena, 2, u32);", "Any number of pushes can follow. None of them has to be tracked.");
  segs=segs.slice(0,mark); used=keep; temps=0;
  snap("EndTemporaryMemory(Temp);", `Everything since the matching Begin is gone at once: <code>Used</code> is set back to ${keep}. The three permanent pushes are untouched. The pointers <code>Scratch</code> and <code>Sorted</code> are now invalid.`);
  segs=[]; used=0;
  snap("Clear(&Arena);", "The whole arena is emptied and its blocks go back to the platform. No object is visited.");
  stepper(host, "An arena: push, push, rewind", steps);
}

/* ======== 2. free list ======== */
function vizFreeList(host){
  const N=4;
  const next=new Array(N).fill(null), name=new Array(N).fill("");
  let head=null, made=false, used=new Set();
  const chain=()=>{ if(!made) return "FirstFreeChunk = 0"; const c=[]; for(let i=head;i!==null;i=next[i]) c.push("slot "+i); return "FirstFreeChunk → "+(c.length?c.join(" → ")+" → 0":"0"); };
  const steps=[];
  const snap=(code, say, hot)=>steps.push({code, say, rows:[
    made ? slots("chunks", Array.from({length:N},(_,i)=>({label:`<i>slot ${i}</i>${used.has(i)?name[i]:"free"}`, kind:(used.has(i)?"perm":"free")+(i===hot?" hot":"")})), chain())
         : slots("chunks", [{label:"<i>none yet</i>&nbsp;", kind:"free"}], chain())]});
  snap("// the world asks for a chunk and the free list is empty", "World chunks are all the same size. They come and go as things move, which an arena alone cannot handle: it can only give memory back from the end.");
  made=true; for(let i=0;i<N;i++){ next[i]=head; head=i; }
  snap("world_chunk *ChunkArray = PushArray(Arena, ChunkCountPerBlock, world_chunk, NoClear());", "So it pushes a whole batch at once and strings every one onto a list. Each is added at the front, so the last one added is first in line. (Four here; the game fills 64&nbsp;KB worth.)");
  const take=label=>{ const s=head; head=next[s]; next[s]=null; used.add(s); name[s]=label; return s; };
  let s=take("(0,0)"); snap("Result = World->FirstFreeChunk; World->FirstFreeChunk = Result->NextInHash;", "Allocating is popping the front of the list: two assignments.", s);
  s=take("(1,0)"); snap("Result = World->FirstFreeChunk; World->FirstFreeChunk = Result->NextInHash;", "A second chunk, the same way.", s);
  const old=[...used].find(i=>name[i]==="(0,0)"); used.delete(old); next[old]=head; head=old;
  snap("Old->NextInHash = World->FirstFreeChunk; World->FirstFreeChunk = Old;", "Freeing is pushing it back on the front. The memory stays in the arena; only the list knows it is available.", old);
  s=take("(5,2)"); snap("Result = World->FirstFreeChunk; World->FirstFreeChunk = Result->NextInHash;", "The next request gets the slot that was just returned. The arena did not grow.", s);
  stepper(host, "A free list on top of an arena", steps);
}

/* ======== 3. a growing arena and temporary memory ======== */
function vizGrow(host){
  const MIN=32;
  let blocks=[], temps=0, mark=null;
  const steps=[];
  const snap=(code, say)=>steps.push({code, say, rows:[0,1,2].map(k=>{
    const b=blocks[k];
    if(!b) return bar("block "+(k+1), MIN, [], "not allocated");
    return bar("block "+(k+1), Math.max(b.size, 40), [...b.segs, ...(b.size<40?[{at:b.size, n:40-b.size, kind:"none"}]:[])],
      `size ${b.size}, used ${b.used}${k?` · ArenaPrev → block ${k}`:" · ArenaPrev → 0"}${k===blocks.length-1?" · <b>CurrentBlock</b>":""}`);
  })});
  const push=(label,n,kind)=>{
    let b=blocks[blocks.length-1];
    if(!b || b.used+n>b.size){ b={size:Math.max(n,MIN), used:0, segs:[]}; blocks.push(b); }
    b.segs.push({at:b.used, n, label, kind}); b.used+=n;
  };
  snap("memory_arena Arena = {}; // MinimumBlockSize: 32 in this picture", "No block yet. <code>CurrentBlock</code> is zero.");
  push("A",20); snap("PushSize(&Arena, 20);", "The first push allocates a block of the minimum size from the platform.");
  mark={n:blocks.length, used:blocks[0].used, segs:blocks[0].segs.length}; temps=1;
  snap("temporary_memory Temp = BeginTemporaryMemory(&Arena);", "The marker now holds two things: the current block and how full it is.");
  push("B",8,"temp"); snap("PushSize(&Arena, 8);", "It fits in block 1.");
  push("C",24,"temp"); snap("PushSize(&Arena, 24);", "24 bytes do not fit in the 4 that are left. A second block is allocated and linked to the first. The end of block 1 stays unused.");
  push("D",40,"temp"); snap("PushSize(&Arena, 40);", "A request larger than the minimum gets a block of its own size.");
  blocks.pop(); snap("FreeLastBlock(Arena); // inside EndTemporaryMemory", "Ending the temporary memory first frees every block newer than the one the marker names: block 3 goes back to the platform.");
  blocks.pop(); snap("FreeLastBlock(Arena); // inside EndTemporaryMemory", "Then block 2.");
  blocks[0].used=mark.used; blocks[0].segs=blocks[0].segs.slice(0,mark.segs); temps=0;
  snap("Arena->CurrentBlock->Used = TempMem.Used;", "Finally the surviving block is rewound. The arena is exactly as it was at Begin.");
  stepper(host, "An arena made of a chain of blocks", steps);
}

/* ======== 4. the asset allocator of days 160 - 497 ======== */
function vizHeap(host){
  const SIZE=100;
  let blocks=[{at:0,n:SIZE,who:null}];
  const lru=[];   /* most recently used first */
  const steps=[];
  const snap=(code, say)=>steps.push({code, say, rows:[
    bar("asset memory", SIZE, blocks.map(b=>({at:b.at, n:b.n, label:b.who?`${b.who} <i>${b.n}</i>`:`free <i>${b.n}</i>`, kind:b.who?"perm":"hole"})), "&nbsp;"),
    slots("last used", lru.length ? lru.map((w,i)=>({label:w+(i===lru.length-1&&lru.length>1?"<i>oldest</i>":"<i>&nbsp;</i>"), kind:"perm"})) : [{label:"nothing<i>&nbsp;</i>", kind:"free"}])
  ]});
  const fit=(who,n)=>{ const k=blocks.findIndex(b=>!b.who && b.n>=n); if(k<0) return false;
    const b=blocks[k], rest=b.n-n; b.who=who; if(rest>0){ b.n=n; blocks.splice(k+1,0,{at:b.at+n,n:rest,who:null}); } lru.unshift(who); return true; };
  const evict=()=>{ const who=lru.pop(); let k=blocks.findIndex(b=>b.who===who); blocks[k].who=null;
    if(k>0 && !blocks[k-1].who){ blocks[k-1].n+=blocks[k].n; blocks.splice(k,1); k--; }
    if(blocks[k+1] && !blocks[k+1].who){ blocks[k].n+=blocks[k+1].n; blocks.splice(k+1,1); }
    return {who, size:blocks[k].n}; };
  snap("asset_memory_block MemorySentinel; // one big free block", "Sizes are shortened to a memory of 100. Block headers, which take a little room in the real code, are left out.");
  fit("tree",30); snap("AcquireAssetMemory(Assets, 30);", "<b>First fit</b>: walk the list, take the first free block that is big enough, and split off what is left over.");
  fit("rock",20); snap("AcquireAssetMemory(Assets, 20);", "Again. Each block records its size and whether it is in use.");
  fit("song",30); snap("AcquireAssetMemory(Assets, 30);", "Assets arrive in whatever order the game asks for them, and their sizes differ.");
  snap("AcquireAssetMemory(Assets, 40);", "A 40 is needed and the only free block is 20. Instead of failing, the allocator starts throwing out the asset that was used longest ago.");
  let r=evict(); snap("Block->Flags &= ~AssetMemory_Used; // evict the oldest", `<b>${r.who}</b> is evicted, leaving a hole of ${r.size}. Its free neighbours would be merged with it, but it has none. Still too small.`);
  r=evict(); snap("MergeIfPossible(Assets, Block->Prev, Block);", `<b>${r.who}</b> goes next. Its block is next to the first hole, so the two merge into one of ${r.size}.`);
  fit("hero",40); snap("Block->Flags |= AssetMemory_Used;", "Now it fits, with a remainder split off again. Nobody freed anything by hand: what stays loaded is decided by what was used recently.");
  stepper(host, "Out of room: split, evict, merge", steps, 165);
}

/* ======== 5. the sound ring buffer ======== */
function vizRing(host){
  const SIZE=32;
  let top=0, live=[];
  const steps=[];
  const snap=(code, say)=>steps.push({code, say, rows:[
    bar("SampleBuffer", SIZE, live.slice().sort((a,b)=>a.at-b.at).map(s=>({at:s.at, n:s.n, label:s.who, kind:s.fresh?"new":"perm"})), `next free offset: <b>${top%SIZE}</b>`)]});
  const reserve=(who,n)=>{
    let at=top%SIZE;
    if(at+n>SIZE){ at=0; top=(top+n)-((top+n)%SIZE); }
    live=live.filter(s=>s.at+s.n<=at || s.at>=at+n);       /* overwritten sounds are gone */
    live.forEach(s=>s.fresh=false);
    live.push({who, at, n, fresh:true}); top+=n;
  };
  snap("InitSoundMemory(Assets, Arena);", "One buffer, allocated once at startup: 256&nbsp;MB in the game, 32 units here. Its size is a power of two, so the position wraps with a bit mask.");
  reserve("music",10); snap("ReserveSoundMemory(Assets, 10);", "Loading a sound reserves the next stretch of the buffer.");
  reserve("jump",9); snap("ReserveSoundMemory(Assets, 9);", "And the next one.");
  reserve("steps",8); snap("ReserveSoundMemory(Assets, 8);", "Nothing is ever freed and there is no list of blocks: only a position that moves forward.");
  reserve("thud",7); snap("ReserveSoundMemory(Assets, 7);", "This one does not fit between the position and the end, so it starts over at offset 0, on top of the oldest sound. <b>music</b> is gone and will be loaded from disk again if it is wanted.");
  reserve("jump",9); snap("Copy(DataSize, Source, Result); // asked for while nearly overwritten", "A sound that is asked for while it lies in the oldest part of the buffer is first copied to the current position. Sounds that keep being used keep surviving; the rest are overwritten.");
  stepper(host, "A ring buffer: the oldest sound is overwritten", steps);
}

/* ======== 6. one run of the game ======== */
function vizRun(host){
  const W=40;
  const steps=[];
  const st={total:[], mode:[], frame:[], task:[]};
  const seg=(list, label, n, kind)=>{ const at=list.reduce((a,s)=>a+s.n,0); list.push({at, n, label, kind}); };
  const snap=(code, say)=>steps.push({code, say, rows:[
    bar("TotalArena", W, st.total.slice()), bar("ModeArena", W, st.mode.slice()),
    bar("FrameArena", W, st.frame.slice()), bar("Task->Arena", W, st.task.slice())]});
  snap("// the program starts: nothing is allocated", "Four of the game's arenas. Watch which ones keep their contents and which ones are emptied, and when. Sizes are not to scale.");
  seg(st.total,"game_state",14); snap("GameState = Memory->GameState = BootstrapPushStruct(game_state, TotalArena);", "The game's whole state is itself pushed onto an arena. It lives until the program exits. Nothing ever frees it.");
  seg(st.mode,"title screen",8); snap("PlayTitleScreen(GameState); // pushes onto ModeArena", "Whatever the title screen needs goes on the mode arena.");
  st.mode=[]; snap("Clear(&GameState->ModeArena); // SetGameMode", "Starting the game changes mode. One call discards everything the title screen allocated.");
  seg(st.mode,"world mode",7); seg(st.mode,"particles",8); seg(st.mode,"lighting",7); seg(st.mode,"world",12,"perm");
  snap("WorldMode->World = CreateWorld(WorldChunkDimInMeters, &GameState->ModeArena);", "The new mode pushes all its own data: its struct, the particle cache, the lighting data, the world.");
  seg(st.frame,"sim region",18,"temp"); snap("temporary_memory SimMemory = BeginTemporaryMemory(TempArena);", "Each frame the entities near the camera are unpacked into a simulation region. It is scratch data, on the frame arena.");
  st.frame=[]; snap("EndTemporaryMemory(WorldSim->SimMemory);", "The frame's simulation is packed back into the world, and the region is dropped.");
  seg(st.frame,"mixer channels",10,"temp"); snap("temporary_memory MixerMemory = BeginTemporaryMemory(TempArena);", "The sound mixer needs two buffers for as long as it runs.");
  st.frame=[]; snap("EndTemporaryMemory(MixerMemory);", "Mixed, converted, dropped.");
  seg(st.task,"load work",9,"temp"); snap("task_with_memory *Task = BeginTaskWithMemory(Assets->GameState, false);", "Loading a bitmap happens on another thread and may take longer than a frame. It gets a small arena of its own, so the frame can end without pulling memory out from under it.");
  seg(st.frame,"next frame",14,"temp"); snap("GameState->FrameArenaTemp = BeginTemporaryMemory(GameState->FrameArena);", "The next frame rewinds the frame arena and starts filling it again. The task's memory is unaffected.");
  st.task=[]; snap("EndTaskWithMemory(Work->Task);", "The load finishes and hands its arena back for the next task.");
  st.mode=[]; st.frame=[]; snap("Clear(&GameState->ModeArena); // back to the title screen", "Leaving the world frees the whole world at once. No entity, chunk or particle is destroyed one by one.");
  stepper(host, "One run of the game: what lives how long", steps);
}

/* the calls in the API tables get the same boxes as names in code */
document.querySelectorAll("table.api td:first-child code").forEach(c=>{
  const plain = c.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;");   /* start again from the bare text */
  c.innerHTML = wrap(">"+plain+"<", 599, {...(window.NAMES && NAMES["*"]), "@lines": window.NAMES && NAMES.text["@lines"]}).slice(1,-1); c.classList.add("symhost"); c.dataset.day = 599;
});

const MAP={arena:vizArena, freelist:vizFreeList, grow:vizGrow, heap:vizHeap, ring:vizRing, run:vizRun};
document.querySelectorAll("[data-viz]").forEach(h=>{ if(MAP[h.dataset.viz]) MAP[h.dataset.viz](h); });
})();
