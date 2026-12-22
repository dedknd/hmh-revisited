/* Top bar and size control shared by the digest pages. */
(function(){
  const PAGES = [["index.html","Memory"],["simd.html","SIMD"],["threads.html","Threads"],["gpu.html","GPU"],["platform.html","Platform"]];

  /* overall size, remembered; 100% is the normal size */
  const STEPS = [80,90,100,110,125,140,160,180,200];
  let size = +localStorage.getItem("size") || 100;
  const root = document.documentElement;
  root.style.setProperty("--z", size/100);   /* before the first paint, so a saved size does not jump */

  /* column = the widest code block on the page, never narrower than 58rem */
  function fit(){
    const a = document.querySelector("article"); if(!a) return;
    root.classList.add("measuring");
    const z = size/100;
    const widest = Math.max(0, ...[...a.querySelectorAll("pre.code")].map(p=>p.getBoundingClientRect().width / z));
    root.classList.remove("measuring");
    root.style.setProperty("--colw", Math.max(928, Math.ceil(widest) + 66) + "px");
  }
  function setSize(v, out){
    size = v; localStorage.setItem("size", v);
    root.style.setProperty("--z", v/100);
    if(out) out.textContent = v + "%";
    fit();
    dispatchEvent(new Event("resize"));        /* open hover boxes reposition themselves */
  }
  function sizer(s){
    if(!s){ s = document.createElement("span"); s.className = "sizer";
      s.innerHTML = `<button type="button" aria-label="Smaller">A−</button><output></output><button type="button" aria-label="Larger">A+</button>`; }
    const [less, more] = s.querySelectorAll("button"), out = s.querySelector("output");
    const step = d => { const i = STEPS.indexOf(size); setSize(STEPS[Math.max(0, Math.min(STEPS.length-1, (i<0?2:i)+d))], out); };
    less.addEventListener("click", ()=>step(-1));
    more.addEventListener("click", ()=>step(1));
    return [s, out];
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    /* the pages carry the bar in their HTML, so it is there from the first paint; only the size buttons are wired here */
    const have = document.querySelector("header.topbar");
    if(have){
      const [, out] = sizer(have.querySelector(".sizer"));
      setSize(size, out);
      addEventListener("load", ()=>document.fonts.ready.then(fit));
      document.fonts.addEventListener("loadingdone", fit);
      return;
    }
    /* pages without it (the prototypes) still get it built here */
    const here = (location.pathname.split("/").pop() || "index.html").replace("gpu_inside.html", "gpu.html");   /* the inside page belongs to GPU */
    const now = (PAGES.find(p=>p[0]===here) || PAGES[0])[1];
    const top = document.createElement("header");
    top.className = "topbar";
    top.innerHTML = `<div class="bar1"><a class="brand" href="index.html"><img class="logo" src="logo-64.png" srcset="logo-64.png 1x, logo-128.png 2x" width="30" height="30" alt="">HANDMADE HERO REVISITED</a><nav>${
      PAGES.map(([h,n])=>`<a href="${h}"${n===now?' class="cur"':''}>${n}</a>`).join("")}</nav></div>
      <div class="bar2"><a href="index.html">Revisited</a> / ${now}</div>`;
    const [sz, out] = sizer();
    top.querySelector("nav").append(sz);
    document.body.insertBefore(top, document.body.firstChild);
    setSize(size, out);
    /* measure again once the web fonts and theme.css have arrived */
    addEventListener("load", ()=>document.fonts.ready.then(fit));
    document.fonts.addEventListener("loadingdone", fit);
  });
})();
