/* Lane animations for the intrinsic popups.
   Behaviour, instruction names, CPUID sets and Skylake numbers were checked against the
   Intel Intrinsics Guide (v3.6.9). The pseudocode and examples here are our own wording. */
(function(){
  const GUIDE = "https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html#text=";
  const INFO = {};
  const h8 = v => (v>>>0).toString(16).toUpperCase().padStart(8,"0");
  const h2 = v => v.toString(16).toUpperCase().padStart(2,"0");
  const r = n => [...Array(n).keys()];
  const fmt = v => typeof v !== "number" ? v : String(Math.round(v*100)/100);

  /* info: [instruction, set, latency, cycles-per-instruction]; demo: {code, rows, out, steps} */
  const add = (name, info, demo) => { INFO[name] = {info, demo}; };

  /* lane-by-lane operation: output lane j reads lane j of every input row */
  function each(rows, fn, code, say, outLabel){
    const n = rows[0][1].length;
    const out = r(n).map(j=>fn(...rows.map(x=>x[1][j]), j));
    return {code, rows, out, outLabel:outLabel||"dst",
      steps:r(n).map(j=>({hot:rows.map((_,i)=>[i,j]), set:[j], say:say(j, rows.map(x=>fmt(x[1][j])), fmt(out[j]))}))};
  }
  /* output lane j copies one input cell: from(j) = [row, cell] or null for zero */
  function move(rows, n, from, code, say, zero){
    const out = r(n).map(j=>{ const f=from(j); return f ? rows[f[0]][1][f[1]] : (zero===undefined?0:zero); });
    return {code, rows, out, outLabel:"dst",
      steps:r(n).map(j=>{ const f=from(j); return {hot:f?[f]:[], set:[j], say:say(j,f)}; })};
  }

  const A = [1.5, 8, -3, 10], B = [2, 0.5, 4, 2.5];
  const ps = (name, ins, lat, cpi, sym, fn, set) => add(name, [ins, set||"SSE", lat, cpi],
    each([["a",A],["b",B]], fn, `for j in 0..3:  dst[j] = ${sym("a[j]","b[j]")}`, (j,v,o)=>`lane ${j}: ${sym(v[0],v[1])} = ${o}`));
  ps("_mm_add_ps","addps",4,.5,(a,b)=>`${a} + ${b}`,(a,b)=>a+b);
  ps("_mm_sub_ps","subps",4,.5,(a,b)=>`${a} − ${b}`,(a,b)=>a-b);
  ps("_mm_mul_ps","mulps",4,.5,(a,b)=>`${a} × ${b}`,(a,b)=>a*b);
  ps("_mm_min_ps","minps",4,.5,(a,b)=>`min(${a}, ${b})`,Math.min);
  ps("_mm_max_ps","maxps",4,.5,(a,b)=>`max(${a}, ${b})`,Math.max);
  add("_mm_sqrt_ps",["sqrtps","SSE",12,3], each([["a",[4,9,2,100]]], Math.sqrt, "for j in 0..3:  dst[j] = sqrt(a[j])", (j,v,o)=>`lane ${j}: √${v[0]} = ${o}`));

  add("_mm_set1_ps",[null,"SSE"], move([["x",[7]]], 4, ()=>[0,0], "for j in 0..3:  dst[j] = x", j=>`lane ${j} gets a copy of x`));
  const setDemo = (name, set, args, rev) => add(name, [null,set], move([["args as written",args]], 4,
    j=>[0, rev?j:3-j], rev ? "for j in 0..3:  dst[j] = argument j" : "for j in 0..3:  dst[j] = argument (3 − j)",
    (j,f)=>`lane ${j} takes argument ${f[1]+1}`));
  setDemo("_mm_set_ps","SSE",["d","c","b","a"],false);
  setDemo("_mm_setr_ps","SSE",["a","b","c","d"],true);
  setDemo("_mm_setr_epi32","SSE2",["a","b","c","d"],true);

  const PIX = ["px0","px1","px2","px3"];
  const copy4 = (name, ins, set, lat, cpi, src, dst, code) => { const d = move([[src,PIX]], 4, j=>[0,j], code, j=>`bytes ${j*4}–${j*4+3} are copied`); d.outLabel=dst; add(name,[ins,set,lat,cpi],d); };
  copy4("_mm_loadu_si128","movdqu","SSE2",6,.5,"memory","dst","dst = 16 bytes at address   // any alignment");
  copy4("_mm_load_ps","movaps","SSE",6,.5,"memory","dst","dst = 16 bytes at address   // address % 16 == 0");
  copy4("_mm_storeu_si128","movdqu","SSE2",5,1,"a","memory","16 bytes at address = a     // any alignment");
  copy4("_mm_store_ps","movaps","SSE",5,1,"a","memory","16 bytes at address = a     // address % 16 == 0");
  copy4("_mm_load_si128","movdqa","SSE2",6,.5,"memory","dst","dst = 16 bytes at address   // address % 16 == 0");
  copy4("_mm_store_si128","movdqa","SSE2",5,1,"a","memory","16 bytes at address = a     // address % 16 == 0");
  (function(){
    const MK = ["FFFFFFFF","00000000","FFFFFFFF","00000000"], OUT = ["px0","old","px2","old"];
    add("_mm_maskmoveu_si128",["maskmovdqu","SSE2",null,null], {code:"for each byte j:  if top bit of mask[j]:  memory[j] = a[j]\n// a non-temporal store: it goes around the cache",
      rows:[["a",PIX],["mask",MK]], out:OUT, outLabel:"memory",
      steps:r(4).map(j=>({hot:[[0,j],[1,j]], set:MK[j][0]==="F"?[j]:[], say:MK[j][0]==="F"?`pixel ${j}: mask set, written to memory`:`pixel ${j}: mask clear, memory keeps its old value`}))});
  })();

  const X = ["80FF4020","FF102030","40808080","00C0FFEE"];
  const bits = (name, ins, set, lat, cpi, a, b, fn, code, sym) => add(name,[ins,set,lat,cpi],
    each([["a",a],["b",b]], (x,y)=>h8(fn(parseInt(x,16),parseInt(y,16))), code, (j,v,o)=>`lane ${j}: ${sym(v[0],v[1])} = ${o}`));
  const BYTE = r(4).map(()=>"000000FF"), MASK = ["FFFFFFFF","00000000","FFFFFFFF","00000000"],
        NEW = r(4).map(()=>"11111111"), OLD = r(4).map(()=>"22222222"),
        HI = r(4).map(()=>"00AA0000"), LO = r(4).map(()=>"000000BB");
  bits("_mm_and_si128","pand","SSE2",1,.33,X,BYTE,(x,y)=>x&y,"dst = a AND b   // all 128 bits",(a,b)=>`${a} & ${b}`);
  bits("_mm_andnot_si128","pandn","SSE2",1,.33,MASK,OLD,(x,y)=>~x&y,"dst = (NOT a) AND b",(a,b)=>`~${a} & ${b}`);
  bits("_mm_or_si128","por","SSE2",1,.33,HI,LO,(x,y)=>x|y,"dst = a OR b",(a,b)=>`${a} | ${b}`);
  bits("_mm_and_ps","andps","SSE",null,null,MASK,NEW,(x,y)=>x&y,"dst = a AND b",(a,b)=>`${a} & ${b}`);
  bits("_mm_andnot_ps","andnps","SSE",null,null,MASK,OLD,(x,y)=>~x&y,"dst = (NOT a) AND b",(a,b)=>`~${a} & ${b}`);
  bits("_mm_or_ps","orps","SSE",null,null,["11111111","00000000","11111111","00000000"],["00000000","22222222","00000000","22222222"],(x,y)=>x|y,"dst = a OR b",(a,b)=>`${a} | ${b}`);

  add("_mm_srli_epi32",["psrld","SSE2",1,.5], each([["a",X]], x=>h8(parseInt(x,16)>>>8), "for j in 0..3:  dst[j] = a[j] >> n   // zeros enter; n > 31 gives 0\n// here n = 8", (j,v,o)=>`lane ${j}: ${v[0]} >> 8 = ${o}`));
  add("_mm_slli_epi32",["pslld","SSE2",1,.5], each([["a",r(4).map(j=>["000000A1","000000B2","000000C3","000000D4"][j])]], x=>h8(parseInt(x,16)<<16), "for j in 0..3:  dst[j] = a[j] << n   // zeros enter; n > 31 gives 0\n// here n = 16", (j,v,o)=>`lane ${j}: ${v[0]} << 16 = ${o}`));
  const BYTES = r(16).map(h2);
  add("_mm_slli_si128",["pslldq","SSE2",1,1], move([["a",BYTES]], 16, j=>j>=4?[0,j-4]:null,
    "dst = a shifted up by n BYTES, zeros enter   // here n = 4", (j,f)=>f?`byte ${j} = a byte ${f[1]}`:`byte ${j} = 0`, "00"));
  add("_mm_srli_si128",["psrldq","SSE2",1,1], move([["a",BYTES]], 16, j=>j<12?[0,j+4]:null,
    "dst = a shifted down by n BYTES, zeros enter   // here n = 4", (j,f)=>f?`byte ${j} = a byte ${f[1]}`:`byte ${j} = 0`, "00"));
  add("_mm_set1_epi8",[null,"SSE2"], move([["x",["FF"]]], 16, ()=>[0,0], "for j in 0..15:  dst[j] = x   // one byte", j=>`byte ${j} gets a copy of x`));
  (function(){
    const V = ["BF800000","3F800000","C0000000","C1200000"], show = ["−1.0","1.0","−2.0","−10.0"];
    const bit = j => V[j][0] >= "8" ? 1 : 0, val = V.reduce((s,_,j)=>s|(bit(j)<<j),0);
    add("_mm_movemask_ps",["movmskps","SSE",null,null], {code:"for j in 0..3:  bit j of dst = top bit of a[j]\nother bits of dst = 0",
      rows:[["a",V]], out:[`${val} (binary ${val.toString(2).padStart(4,"0")})`], outLabel:"int",
      steps:r(4).map(j=>({hot:[[0,j]], set:[0], say:`lane ${j} holds ${show[j]}: top bit ${bit(j)}, so bit ${j} = ${bit(j)}`}))});
  })();
  (function(){
    const V = [1.5,8,-3,10];
    add("_mm_extract_ps",["extractps","SSE4.1",null,null], {code:"dst = the bits of a[ n & 3 ], as an int   // here n = 1", rows:[["a",V]], out:["0x41000000"], outLabel:"int",
      steps:[{hot:[[0,1]], set:[0], say:"lane 1 holds 8.0. Its bits, 0x41000000, arrive as an int, not as a float"}]});
    add("_mm_cvtss_f32",[null,"SSE"], {code:"dst = a[0]   // lane 0 already is a float register", rows:[["a",V]], out:[1.5], outLabel:"float",
      steps:[{hot:[[0,0]], set:[0], say:"lane 0 is read as an ordinary float"}]});
  })();

  add("_mm_cvtepi32_ps",["cvtdq2ps","SSE2",4,.5], each([["a (int)",[3,-7,255,1000]]], x=>x.toFixed(1), "for j in 0..3:  dst[j] = (float) a[j]", (j,v,o)=>`lane ${j}: ${v[0]} → ${o}`));
  const F = [2.7,-2.7,2.5,3.5];
  const even = x => { const f=Math.floor(x), d=x-f; return d>.5?f+1:d<.5?f:(f%2?f+1:f); };
  add("_mm_cvtps_epi32",["cvtps2dq","SSE2",4,.5], each([["a (float)",F]], even, "for j in 0..3:  dst[j] = round(a[j])   // default mode: ties go to even", (j,v,o)=>`lane ${j}: ${v[0]} → ${o}`));
  add("_mm_cvttps_epi32",["cvttps2dq","SSE2",4,.5], each([["a (float)",F]], Math.trunc, "for j in 0..3:  dst[j] = a[j] cut toward zero", (j,v,o)=>`lane ${j}: ${v[0]} → ${o}`));
  add("_mm_castps_si128",[null,"SSE2"], move([["a (floats)",["3F800000","40000000","00000000","BF800000"]]], 4, j=>[0,j],
    "dst = the same 128 bits, now typed as integers   // no instruction", j=>`lane ${j}: bits unchanged (${["1.0","2.0","0.0","-1.0"][j]} as a float)`));

  const C = [5,1,3,2], D = [3,3,3,3];
  const cmp = (name, sym, fn) => add(name,["cmpps","SSE",4,.5], each([["a",C],["b",D]], (a,b)=>fn(a,b)?"FFFFFFFF":"00000000",
    `for j in 0..3:  dst[j] = (a[j] ${sym} b[j]) ? all ones : all zeros`, (j,v,o)=>`lane ${j}: ${v[0]} ${sym} ${v[1]} → ${o}`));
  cmp("_mm_cmpge_ps","≥",(a,b)=>a>=b); cmp("_mm_cmple_ps","≤",(a,b)=>a<=b);

  const M = [300,-300,1000,255,16384,7,-1,200], N = [300,300,1000,255,4,6,1,200];
  const s16 = v => (v<<16)>>16;
  const mul16 = (name, ins, lat, pick, code, part) => add(name,[ins,"SSE2",lat,.5], each([["a",M],["b",N]], (a,b)=>pick(a*b), code, (j,v,o)=>`lane ${j}: ${v[0]} × ${v[1]} = ${M[j]*N[j]}, ${part} 16 bits = ${o}`));
  mul16("_mm_mullo_epi16","pmullw",5,s16,"for j in 0..7:  dst[j] = low 16 bits of a[j] × b[j]","low");
  mul16("_mm_mulhi_epi16","pmulhw",5,p=>p>>16,"for j in 0..7:  dst[j] = high 16 bits of a[j] × b[j]","high");

  const L = ["L0","L1","L2","L3"], R = ["R0","R1","R2","R3"];
  const unpack = (name, ins, base, code) => add(name,[ins,"SSE2",1,1], move([["a",L],["b",R]], 4, j=>[j&1, base+(j>>1)], code,
    (j,f)=>`lane ${j} = ${f[0]?"b":"a"}[${f[1]}]`));
  unpack("_mm_unpacklo_epi32","punpckldq",0,"dst = a[0], b[0], a[1], b[1]");
  unpack("_mm_unpackhi_epi32","punpckhdq",2,"dst = a[2], b[2], a[3], b[3]");

  const PICK = [3,2,1,0,7,6,5,4,0,0,0,0,128,128,128,128];
  add("_mm_shuffle_epi8",["pshufb","SSSE3",1,1], move([["a",BYTES],["b (picks)",PICK.map(h2)]], 16, j=>PICK[j]&128?null:[0,PICK[j]&15],
    "for j in 0..15:  dst[j] = (b[j] top bit set) ? 0\n                        : a[ b[j] & 15 ]",
    (j,f)=>f?`byte ${j}: b says ${f[1]}, so copy a[${f[1]}]`:`byte ${j}: top bit of b set, so 0`, "00"));
  /* show the selector byte too */
  INFO._mm_shuffle_epi8.demo.steps.forEach((s,j)=>s.hot.push([1,j]));

  (function(){
    const V = [900,412,77,1300,77,5000,42,650];
    const steps = []; let best = 0;
    V.forEach((v,j)=>{ const better = v < V[best]; if(better) best=j;
      steps.push({hot:[[0,j],[0,best]], set:[], say: j===0?`start: minimum ${v} at position 0`:`j=${j}: ${v} ${better?"is smaller, keep it":"is not smaller"} (min ${V[best]} at ${best})`}); });
    steps.push({hot:[[0,best]], set:r(8), say:`element 0 = ${V[best]}, element 1 = position ${best}, the rest are zero`});
    add("_mm_minpos_epu16",["phminposuw","SSE4.1",4,null], {code:"min, pos = a[0], 0\nfor j in 1..7:  if a[j] < min:  min, pos = a[j], j\ndst = min, pos, 0, 0, 0, 0, 0, 0",
      rows:[["a",V]], out:[V[best],best,0,0,0,0,0,0], outLabel:"dst", steps});
  })();
  (function(){
    const V = [10,11,12,13,14,15,16,17];
    add("_mm_extract_epi16",["pextrw","SSE2",3,1], {code:"dst = a[ n & 7 ], zero-extended   // here n = 5", rows:[["a",V]], out:[V[5]], outLabel:"int",
      steps:[{hot:[[0,5]], set:[0], say:`copy element 5 (${V[5]}) into an ordinary register`}]});
  })();
  /* SSE4.1 and other names used in the text; timings left out where not checked */
  add("_mm_blendv_ps",["blendvps","SSE4.1",null,null], each([["a",[1.5,8,-3,10]],["b",[2,0.5,4,2.5]],["mask",["FFFFFFFF","00000000","00000000","FFFFFFFF"]]],
    (a,b,m)=>m[0]>="8"?b:a, "for j in 0..3:  dst[j] = (top bit of mask[j]) ? b[j] : a[j]",
    (j,v,o)=>`lane ${j}: mask top bit ${v[2][0]>="8"?1:0}, so take ${v[2][0]>="8"?"b":"a"} = ${o}`));
  add("_mm_mullo_epi32",["pmulld","SSE4.1",null,null], each([["a",[3,-7,100000,65536]],["b",[5,6,100000,65536]]], (a,b)=>Math.imul(a,b),
    "for j in 0..3:  dst[j] = low 32 bits of a[j] × b[j]", (j,v,o)=>`lane ${j}: ${v[0]} × ${v[1]}, low 32 bits = ${o}`));
  add("_mm_rsqrt_ps",["rsqrtps","SSE",null,null], each([["a",[4,16,2,100]]], x=>"≈ "+fmt(1/Math.sqrt(x)),
    "for j in 0..3:  dst[j] ≈ 1 / sqrt(a[j])   // about 12 bits of precision", (j,v,o)=>`lane ${j}: 1 / √${v[0]} ${o}`));
  add("_mm_cvtsi128_si32",["movd","SSE2",null,null], {code:"dst = a[0]   // lane 0: bits 0–31 of the register", rows:[["a",[42,7,9,3]]], out:[42], outLabel:"int",
    steps:[{hot:[[0,0]], set:[0], say:"lane 0 (42) is copied into an ordinary integer register"}]});
  (function(){
    const a=[0,8,-3,10], b=[2.7,0.5,4,2.5];
    add("_mm_floor_ps",["roundps","SSE4.1",null,null], each([["a",b]], Math.floor, "for j in 0..3:  dst[j] = floor(a[j])", (j,v,o)=>`lane ${j}: floor(${v[0]}) = ${o}`));
    add("_mm_floor_ss",["roundss","SSE4.1",null,null], {code:"dst[0] = floor(b[0])\ndst[1..3] = a[1..3]", rows:[["a",a],["b",b]], out:[Math.floor(b[0]),a[1],a[2],a[3]], outLabel:"dst",
      steps:[{hot:[[1,0]], set:[0], say:"lane 0: floor(2.7) = 2"}].concat([1,2,3].map(j=>({hot:[[0,j]], set:[j], say:`lane ${j} is copied from a`})))});
  })();

  add("_mm_extract_epi32",["pextrd","SSE4.1",null,null], {code:"dst = a[ n & 3 ], as an int   // here n = 0", rows:[["a",[42,7,9,3]]], out:[42], outLabel:"int",
    steps:[{hot:[[0,0]], set:[0], say:"lane 0 (42) is copied into an ordinary integer register"}]});
  add("_mm_set_epi64x",[null,"SSE2"], move([["as written",["hi","lo"]]], 2, j=>[0,1-j], "dst = { lo, hi }   // two 64-bit halves; the argument written first goes into the upper one", (j,f)=>`${j?"upper":"lower"} half takes argument ${f[1]+1}`));
  add("_mm_aesdec_si128",["aesdec","AES",null,null], {code:"t = InvShiftRows(a)\nt = InvSubBytes(t)\nt = InvMixColumns(t)\ndst = t XOR key", rows:[["a",["16 bytes of data"]],["key",["16 bytes"]]], out:["16 mixed bytes"], outLabel:"dst",
    steps:[{hot:[[0,0]], set:[], say:"one round of AES decryption: the bytes change places"},{hot:[[0,0]], set:[], say:"each byte is replaced through a fixed table"},{hot:[[0,0]], set:[], say:"each column of four bytes is mixed"},{hot:[[0,0],[1,0]], set:[0], say:"the key is XORed in. Hash32 uses two such rounds to scramble its input, not to decrypt anything"}]});
  add("_mm_packs_epi32",["packssdw","SSE2",1,1], (function(){
    const a=[100,40000,-5,-70000], b=[32767,32768,0,123456], sat=v=>Math.max(-32768,Math.min(32767,v));
    const out=a.concat(b).map(sat);
    return {code:"sat(x) = clamp x to -32768 .. 32767\ndst = sat(a[0..3]) followed by sat(b[0..3])", rows:[["a (32-bit)",a],["b (32-bit)",b]], out, outLabel:"dst (16-bit)",
      steps:r(8).map(j=>({hot:[[j>>2,j&3]], set:[j], say:`element ${j}: ${a.concat(b)[j]} → ${out[j]}${out[j]!==a.concat(b)[j]?" (saturated)":""}`}))};
  })());

  /* ---------- rendering ---------- */
  const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const cells = (vals, wide) => vals.map(v=>`<span class="ic">${esc(fmt(v))}</span>`).join("");
  /* same colours as the lanes: amber for what is read, accent for what is written. Comments are left alone. */
  function roles(d){
    const re = /(16 bytes at address|argument(?: j)?|\b(?:dst|result|min|pos|mask|memory|a|b|x)\b(?:\[(?:j|\d(?:\.\.\d)?)\])?)/;
    return d.code.split("\n").map(line=>{
      const c=line.indexOf("//"), code=c<0?line:line.slice(0,c), comment=c<0?"":line.slice(c);
      if(line.startsWith("sat(x)")) return esc(line);   /* a definition, not an instruction */
      const eq=code.search(/(^|[^=!<>≥≤])=(?!=)/), from=code.lastIndexOf(":", eq);
      let at=0;
      return code.split(re).map((p,i)=>{
        const start=at; at+=p.length;
        if(!(i%2)) return esc(p);
        const memory = p==="16 bytes at address" && d.outLabel!=="memory";
        const written = !memory && eq>=0 && start>from && start<=eq;
        return `<span class="${written?"wr":"rd"}">${esc(p)}</span>`;
      }).join("")+esc(comment);
    }).join("\n");
  }
  function html(name){
    const e = INFO[name], link = `<a class="iguide" href="${GUIDE}${name}" target="_blank" rel="noopener">Intel Intrinsics Guide ↗</a>`;
    if(!e) return /^_mm/.test(name) ? `<div class="ibox">${link}</div>` : "";
    const [ins,set,lat,cpi] = e.info, d = e.demo;
    const meta = [ins ? `instruction <b>${ins}</b>` : "no single instruction", set,
                  lat ? `Skylake: latency ${lat}${cpi?`, ${cpi} ${cpi===1?"cycle":"cycles"} each back to back`:""}` : ""].filter(Boolean).join(" · ");
    const row = ([label,vals], i) => `<div class="irow" data-r="${i}"><em>${esc(label)}</em>${cells(vals)}</div>`;
    return `<div class="ibox" data-name="${name}"><pre class="ipseudo">${roles(d)}<span class="ij"></span></pre>
      <div class="ilanes">${d.rows.map(row).join("")}<div class="irow iout"><em>${esc(d.outLabel)}</em>${cells(d.out)}${d.out.length===1 ? '<span class="ic ighost"></span>'.repeat(d.rows[0][1].length-1) : ""}</div></div>
      <div class="isay">&nbsp;</div>
      <div class="ifoot"><span>${meta}</span>${link}</div>
      <div class="inote"><span>Lane 0 is drawn on the left. Example values are made up.</span><span class="vlegend"><span class="rd">read</span><span class="wr">written</span></span></div></div>`;
  }
  function mount(el){
    const box = el.querySelector(".ibox[data-name]"); if(!box) return;
    const d = INFO[box.dataset.name].demo, rows = [...box.querySelectorAll(".irow:not(.iout)")],
          out = [...box.querySelectorAll(".iout .ic:not(.ighost)")], say = box.querySelector(".isay"), at = box.querySelector(".ij");
    let k = 0, hold = 0;
    const draw = () => {
      box.querySelectorAll(".ic.hot").forEach(c=>c.classList.remove("hot"));
      const done = new Set(); d.steps.slice(0,k+1).forEach(s=>s.set.forEach(j=>done.add(j)));
      out.forEach((c,j)=>{ c.classList.toggle("empty", !done.has(j)); c.classList.remove("hot","flash"); });
      d.steps[k].hot.forEach(([i,j])=>rows[i].querySelectorAll(".ic")[j].classList.add("hot"));
      void box.offsetWidth;   /* restart the flash on a lane that stays written */
      d.steps[k].set.forEach(j=>out[j].classList.add("hot","flash"));
      say.textContent = d.steps[k].say;
      const s = d.steps[k], j = !/for j in/.test(d.code) ? null : s.set.length===1 ? s.set[0] : !s.set.length && k ? k : null;
      at.textContent = j===null ? "" : `j = ${j}`;
    };
    draw();
    const pace = 900;
    const timer = setInterval(()=>{
      if(!box.isConnected){ clearInterval(timer); return; }
      if(k === d.steps.length-1 && ++hold < 3) return;   /* rest on the finished result */
      hold = 0; k = (k+1) % d.steps.length; draw();
    }, pace);
  }
  window.INTR = {html, mount, has:n=>!!INFO[n]};
})();
