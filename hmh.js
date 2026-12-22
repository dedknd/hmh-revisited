"use strict";
/* ---------- data ---------- */
const VIDEOS = {
  1:{id:"Ee3EtYb8d1o", title:"Setting Up the Windows Build"},
  2:{id:"4ROiWonnWGk", title:"Opening a Win32 Window"},
  3:{id:"GAi_nTx1zG8", title:"Allocating a Back Buffer"},
  5:{id:"w7ay7QXmo_o", title:"Windows Graphics Review"},
  13:{id:"Lt9DfMzZ9sI", title:"Platform-independent User Input"},
  15:{id:"kdAte9pdLv8", title:"Platform-independent Debug File I/O"},
  17:{id:"WDB718JId4M", title:"Unified Keyboard and Gamepad Input"},
  21:{id:"WMSBRk5WG58", title:"Loading Game Code Dynamically"},
  7:{id:"qGC3xiliJW8", title:"Initializing DirectSound"},
  8:{id:"uiW1D1Vc7IQ", title:"Writing a Square Wave to DirectSound"},
  9:{id:"8y9nPk1c45c", title:"Variable-Pitch Sine Wave Output"},
  19:{id:"qFl62ka51Mc", title:"Improving Audio Synchronization"},
  20:{id:"hELF8KRqSIs", title:"Debugging the Audio Sync"},
  24:{id:"nBBTPRO8AMI", title:"Win32 Platform Layer Cleanup"},
  22:{id:"oijEnriqqcs", title:"Instantaneous Live Code Editing"},
  23:{id:"xrUSrVvB21c", title:"Looped Live Code Editing"},
  39:{id:"R8BiV_uYT6E", title:"Basic Bitmap Rendering Cleanup"},
  40:{id:"YBCOijN2fNA", title:"Cursor Hiding and Fullscreen Support"},
  25:{id:"es-Bou2dIdY", title:"Finishing the Win32 Prototyping Layer"},
  279:{id:"yJjVBh7r9-s", title:"Finishing World Chunk Entity Storage"},
  94:{id:"GKVMOmEGVoQ", title:"Converting sRGB to Light-linear Space"},
  607:{id:"th7U72CBj3A", title:"Finishing Debugging the Grid Raycaster"},
  608:{id:"rVJw10RkR9c", title:"Visualizing Lighting Values"},
  610:{id:"7w82SyDmyR8", title:"Removing Incorrect Voxel-Voxel Reflections"},
  612:{id:"W3ml7cO96F0", title:"First Pass Optimization of Voxel Sampling"},
  613:{id:"yLOCk-utMbE", title:"Merging the Raycaster with the Sampler"},
  614:{id:"IxeKOAcvgK0", title:"Continuing Streamlining the Raycaster"},
  616:{id:"rrcYMDRE9wA", title:"Tableless Grid Walk"},
  617:{id:"1TGecaeol7g", title:"Half-resolution Spatial Grid"},
  625:{id:"nIeqZzUPqp8", title:"Fixing the “Lighting” Bug"},
  645:{id:"UCdJhmFhwHc", title:"Switching to Voxel Centers for Collision"},
  651:{id:"h-ueZgo_Txk", title:"Fixing Light Feedback"},
  652:{id:"SuvSMkf9-i8", title:"Stochastic Ray Origins"},
  654:{id:"w4lHAdy6KaA", title:"Self-illuminating Floor Tiles"},
  586:{id:"BoWkXfSgJdE", title:"Finishing Indirect Diffuse Sampling"},
  587:{id:"J0Z4rdTYM0Y", title:"Optimizing the Specular to Diffuse Transform"},
  588:{id:"S3JutszP9fg", title:"Aligning Light Voxels with the Camera"},
  589:{id:"w-Yyg-mw1-s", title:"Aligning Sampling Spheres with the Octahedral Map"},
  591:{id:"Rj7nCMEuhMQ", title:"Making a Stand-alone Lighting Performance Test"},
  594:{id:"TzoW0CjmPl8", title:"Switching from Center-Radius to Min-Max"},
  603:{id:"24VtonJ4Xj0", title:"Grid Raycaster Table Generation"},
  606:{id:"mIE2VDut6fg", title:"Debugging Grid Raycasting with Visualizations"},
  646:{id:"B22gfqVJo3w", title:"Removing Z from Lighting"},
  649:{id:"kcmku4TMTek", title:"Removing Lighting Walk Tables"},
  653:{id:"4U33fh8Lj5w", title:"Adding a Filmic Response Curve"},
  655:{id:"pITjYkjGha4", title:"Revisiting Entity Movement"},
  656:{id:"-GBFPHJbXFQ", title:"Sketching Out Move Queues"},
  659:{id:"mCTZHC7u5FE", title:"Immediate-mode Level Generation"},
  663:{id:"LR3THwlv_r4", title:"Simplifying Entity Storage, Part I"},
  478:{id:"0d0_NitChCY", title:"Changing to Single Dispatch Per Pass (Part 2)"},
  479:{id:"wzDx--c5uUo", title:"Large Texture Support"},
  480:{id:"FvNWEIaz9tM", title:"Debugging Large Texture Support"},
  546:{id:"mpRKQCi3tjw", title:"GPU MIP Mapping"},
  547:{id:"BxHuaLnVocE", title:"Starting the Move to Light Probes"},
  554:{id:"dl4QKPK8LMo", title:"Reducing GPU Memory Footprint"},
  555:{id:"fduWZsh1riQ", title:"Looking for GPU Performance Issues"},
  556:{id:"M6qE6ncZV68", title:"Optimizing Depth Peeling and Multisample Resolves"},
  557:{id:"4RQ8fMyN4Tw", title:"Basic Dynamic Quad Output Optimizations"},
  560:{id:"3w_JPx14aS8", title:"Querying Irradiance Directly from Voxels"},
  561:{id:"6m3xD5Gm9DA", title:"Sampling Light Voxels with a Reflection Vector"},
  575:{id:"Pax5jIz6m_Q", title:"Generalizing Code Reloading"},
  577:{id:"1GqCmW_1BCw", title:"Adding Octahedral Light Atlases"},
  578:{id:"djWM1u7ZrNk", title:"Sampling Octahedral Atlases"},
  580:{id:"8PxkSisBp3I", title:"Investigating Octahedral Interpolation"},
  584:{id:"gCZL4SWJYAI", title:"Enabling Infinite-Bounce Lighting"},
  585:{id:"0WXRn82zHys", title:"Centralized Light Atlas Handling"},
  223:{id:"btGVLs4NSOM", title:"Playing Multiple Cutscenes"},
  335:{id:"Ed13_ISgrU8", title:"Moving Entities on Boost Squares"},
  362:{id:"5tKiQd73rPk", title:"Matrix Multiplication and Transform Order"},
  499:{id:"Xv3uTUvE-zw", title:"Unifying Debug and Editor Modes"},
  6:{id:"J3y1x54vyIQ", title:"Gamepad and Keyboard Input"},
  27:{id:"Mi98zVBb6Wk", title:"Exploration-based Architecture"},
  49:{id:"CIe8J9ScmRo", title:"Debugging Canonical Coordinates"},
  77:{id:"9IGZGfVvc0s", title:"Entity Ground Points"},
  132:{id:"qyHM36RQxAI", title:"Asset Streaming"},
  183:{id:"tdrTk9Ba3VM", title:"Platform Layer Debug Events"},
  334:{id:"6GY-9Uia_2g", title:"Adding Boost Pads"},
  411:{id:"opL_VChuNOw", title:"Switching to Rectangular Lighting Elements"},
  4:{id:"hNKU8Jiza2g", title:"Animating the Back Buffer"},
  12:{id:"5YhR2zAkQmo", title:"Platform-independent Sound Output"},
  57:{id:"nAFuhA8xqTk", title:"Spatially Partitioning Entities"},
  65:{id:"XfBTNH0nL4I", title:"Finishing the Simulation Region Change"},
  88:{id:"zbufcZ_JBbU", title:"Push Buffer Rendering"},
  140:{id:"UuqcgQxpfO8", title:"Implemented a Sound Mixer"},
  141:{id:"Yvv9nVqGC5w", title:"Streaming Large Audio in Chunks"},
  158:{id:"D5JG3XGPf8Y", title:"Tracking Asset Usage"},
  161:{id:"1LyHQVYlClw", title:"Finishing the General Purpose Allocator"},
  190:{id:"7jmDV_Hk42U", title:"Cleaning Up Debug Globals"},
  216:{id:"lPnPNaC-KJg", title:"On-demand Deallocation"},
  226:{id:"2X6A70ONyO0", title:"Handling Multiple Metagame Modes"},
  344:{id:"7oXRggHaP60", title:"Selective Memory Restoration"},
  346:{id:"XBft9E6NBDU", title:"Consolidating Memory Block Headers"},
  347:{id:"wuYRpxnE9R8", title:"Debugging Win32 Memory List Corruption"},
  474:{id:"R-_cK8jBNPE", title:"Removing the Transient State Concept"},
  497:{id:"IlLZyemvqB8", title:"Starting on Asset System Cleanup"},
  498:{id:"aQyYn_y2Tcg", title:"Finishing Asset System Cleanup"},
  507:{id:"N882oz3Kv2A", title:"LRU Texture Handle Reuse"},
  525:{id:"t81mqx7rf1k", title:"Cleaning Up Import Tag Grids"},
  526:{id:"sU56s8w878Q", title:"Single-Buffer Sound Streaming"},
  541:{id:"o7rKOhvNPjw", title:"Adding Call Sites to the Arena Display"},
  543:{id:"kWXQTOPy_1o", title:"Moving Unpacked Entities from the Sim Region to World"},
  544:{id:"6MN0Ks5VeSg", title:"Caching Unpacked Entities Across Frames"},
  545:{id:"0g79tWCv7x0", title:"Adding Ground Cover"},
  0:{id:"A2dxjOjWHxQ", title:"Handmade Hero - Announcement Trailer"},   /* not an episode: shown as "Trailer" */
  14:{id:"tcENxzeTjbI", title:"Platform-independent Game Memory"},
  34:{id:"IJYTwhqfKLg", title:"Tile Map Memory"},
  85:{id:"QhjuxnQyBwk", title:"Transient Ground Buffers"},
  131:{id:"6blXhvPIz5g", title:"Asynchronous Ground Chunk Composition"},
  157:{id:"MvDUe2evkHg", title:"Introduction to General Purpose Allocation"},
  160:{id:"MyGsWY6dezE", title:"Basic General Purpose Allocation"},
  341:{id:"lzdKgeovBN0", title:"Dynamically Growing Arenas"},
  342:{id:"7COUJ8eef6A", title:"Supporting Temporary Memory in Dynamic Arenas"},
  345:{id:"imxqyPgUIcM", title:"Protecting Memory Pages for Underflow Detection"},
  351:{id:"6mTkcOlaUUc", title:"Optimizing Multithreaded Simulation Regions"},
  112:{id:"qin-Eps3U_E", title:"A Mental Model of CPU Performance"},
  113:{id:"QdTqYhv8tL0", title:"Simple Performance Counters"},
  114:{id:"_vkI9BedvKA", title:"Preparing a Function for Optimization"},
  115:{id:"YnnTb0AQgYM", title:"SIMD Basics"},
  116:{id:"1CVmlnhgT3g", title:"Converting Math Operations to SIMD"},
  117:{id:"90eSF6jLzvQ", title:"Packing Pixels for the Framebuffer"},
  118:{id:"-_X0UYCGaVA", title:"Wide Unpacking and Masking"},
  119:{id:"NPDL1OENYio", title:"Counting Intrinsics"},
  120:{id:"-c-0s6KiPSw", title:"Measuring Port Usage with IACA"},
  121:{id:"kZlPYka1T0g", title:"Rendering in Tiles"},
  144:{id:"l3zbzEYRLJc", title:"SSE Mixer Pre and Post Loops"},
  145:{id:"W3rrlUEaW1E", title:"SSE Mixer Main Loop"},
  146:{id:"YlKPcSwXh54", title:"Accumulation vs. Explicit Calculation"},
  337:{id:"ucZLbYLTmd0", title:"Convenient SIMD for Particles"},
  431:{id:"ZnDtlj-_LYE", title:"SIMD Raycasting"},
  432:{id:"VvxxX9LxR9I", title:"Finishing the Main SIMD Raycasting Loop"},
  433:{id:"vohsUKjg9tU", title:"Optimizing Ray vs. AABB Intersections"},
  434:{id:"OlSYfj8VZi0", title:"Replacing the Pseudo-random Number Generator"},
  550:{id:"BzrMiEVa3gs", title:"SIMD Raycast Point and Normal Computations"},
  166:{id:"jIWa0AZz2Sk", title:"Adding Locks to the Asset Operations"},
  565:{id:"PinOVuuBSnM", title:"Reconstructing Multiple Lights"},
  590:{id:"cprFjrly3BU", title:"Starting Raycast Optimizations"},
  595:{id:"3vWqM96zT-w", title:"Sketching Out A K-d Tree Loop"},
  598:{id:"gHAH9h_WVyM", title:"Exploring Voxel Partitions for Raycasting"},
  599:{id:"HN5IP9q4pWE", title:"Implementing the Grid Raycast Postamble"},
  355:{id:"pqOlYhlfxSE", title:"Clearing Out Pending GitHub Bugs"},
  592:{id:"YTIz_eV_BsE", title:"Capturing the Entire Lighting Data"},
  597:{id:"OzoG0cuV5_A", title:"Basic Kd-tree Construction"},
  11:{id:"_4vnV2Eng7M", title:"The Basics of Platform API Design"},
  18:{id:"TPpn2fee77M", title:"Enforcing a Video Frame Rate"},
  122:{id:"qkugPXGeX58", title:"Introduction to Multithreading"},
  123:{id:"_olNhuuRYxo", title:"Interlocked Operations"},
  124:{id:"W_szrzjYuvs", title:"Memory Barriers and Semaphores"},
  125:{id:"ZAZV_PGlQ0s", title:"Abstracting the Work Queue"},
  126:{id:"0jfDwujUY4Y", title:"Circular FIFO Work Queue"},
  127:{id:"blcNbU70I9o", title:"Aligning Rendering Memory"},
  320:{id:"kvSbiHrFKNk", title:"Inverting a 2x2 Matrix by Hand"},
  379:{id:"Y2fxi_lFwE0", title:"Debug Overlay Cleanup and Render Group Performance Investigation"},
  404:{id:"xNS8M-vHUp8", title:"Voxel-Indexed Lighting Samples"},
  461:{id:"k6K7smNtM8A", title:"Checking for File Date Changes"},
  494:{id:"0Dpi3fIWiBo", title:"Preparing Entity Pieces for Alignment Points"},
  535:{id:"Ba8W1dpqaRU", title:"Minor Art Update, Reenabling Particles, Glove Fixes"},
  582:{id:"YyEvNfCgkJ0", title:"Converting Specular Maps to Diffuse"},
  593:{id:"uoVm_59w03o", title:"Debugging Lighting Validation"},
  130:{id:"odlnqAsclFo", title:"Seamless Bilinear Tiling"},
  133:{id:"u0LjxqHmvkk", title:"Preliminary Asset Structuring"},
  159:{id:"ZrAoRHSTzMY", title:"Cleaning Up the Loaded Asset Infrastructure"},
  165:{id:"9_jVu7RfP88", title:"Fixing an Asset System Thread Bug"},
  178:{id:"oDZ-sh0cKoY", title:"Thread-safe Performance Counters"},
  181:{id:"s_qSvBp6nFw", title:"Log-based Performance Counters"},
  182:{id:"fNufyLQacDw", title:"Fast Thread ID Retrieval"},
  184:{id:"YP9oNMb_VIg", title:"Collating Debug Events"},
  228:{id:"4sdqC9V4P_g", title:"Waiting for Dependent Tasks on Metagame Mode Changes"},
  243:{id:"onEloWtN91Y", title:"Asynchronous Texture Downloads"},
  324:{id:"B5LcmXI1O6w", title:"Moving Away from Multiple OpenGL Contexts"},
  325:{id:"A2kCmouscjM", title:"Ticket Mutexes"},
  330:{id:"a346y2H9JcU", title:"Fixings Bugs from the Issue List"},
  343:{id:"MSDl5-akNLE", title:"Saving and Restoring Dynamically Allocated Memory Pages"},
  350:{id:"tWzslFE9Qvg", title:"Multithreaded World Simulation"},
  430:{id:"_S6xFy1Le-g", title:"Stratifying and Multithreading the Lighting"},
  435:{id:"sE4tUVaxiV0", title:"Removing the CRT from the Win32 Loader"},
  472:{id:"D3nI8x_pxpU", title:"Making a Simple Scene with the Separated Renderer"},
  583:{id:"WzXFlKj5G2o", title:"Streamlining the New Lighting Pipeline"},
  235:{id:"5Klc9RZPG7M", title:"Initializing OpenGL on Windows"},
  236:{id:"vbnozKJM0Oo", title:"GPU Conceptual Overview"},
  237:{id:"YIOpZ9M5pc4", title:"Displaying an Image with OpenGL"},
  238:{id:"kBuaCqaCYwE", title:"Making OpenGL Use Our Screen Coordinates"},
  239:{id:"jH7i0YXN9FU", title:"Rendering the Game Through OpenGL"},
  240:{id:"s1S76SBWxcg", title:"Moving the Renderer into a Third Tier"},
  241:{id:"1OMTFa09lHM", title:"OpenGL VSync and sRGB Extensions"},
  242:{id:"99kIYIEzbpc", title:"OpenGL Context Escalation"},
  244:{id:"SWtV8B3rssw", title:"Finishing Asynchronous Texture Downloads"},
  245:{id:"SvlirEF-R-4", title:"Using wglChoosePixelFormatARB"},
  246:{id:"ml5E9-tzEns", title:"Moving Worker Context Creation to the Main Thread"},
  256:{id:"FRzg9eYHnTw", title:"XBox Controller Stalls and Fixing GL Blit Gamma"},
  321:{id:"kKj3wzpVrMo", title:"Multiple OpenGL Render Targets"},
  322:{id:"EKxPnlQ2ipI", title:"Handling Multiple Display Aspect Ratios"},
  323:{id:"YssqJ7eDnv0", title:"Fixing Miscellaneous Bugs"},
  358:{id:"7EiCGEgb_No", title:"Introduction to Depth Buffers"},
  359:{id:"ykOBtVPjzq4", title:"OpenGL Projection Matrices Revisited"},
  360:{id:"EDfb-13wgk0", title:"Moving the Perspective Divide to OpenGL"},
  364:{id:"m8trVjY2WgI", title:"Enabling the OpenGL Depth Buffer"},
  367:{id:"imW4sX3vVwY", title:"Enabling OpenGL Multisampling"},
  368:{id:"37KXLsjTRBo", title:"Compiling and Linking Shaders in OpenGL"},
  369:{id:"GtNvxxl3AK4", title:"Introduction to Vertex and Fragment Shaders"},
  370:{id:"PGNH3SKmgEo", title:"Shader Fallback sRGB"},
  371:{id:"Bn97Txqu9No", title:"OpenGL Vertex Arrays"},
  372:{id:"9PkR8pdDOtw", title:"Using Strictly OpenGL Core Profile"},
  375:{id:"RvEOtCTDWf0", title:"Adding Distance-based Fog"},
  381:{id:"JZIQHygH2cc", title:"Two-pass Depth Peeling"},
  382:{id:"up8hb_TrKTE", title:"Depth Peel Compositing"},
  383:{id:"AHB5J_FPaW4", title:"Fixing Depth Peel Artifacts"},
  385:{id:"vOre9E5hJzc", title:"Trying Multisampled Depth Peels"},
  386:{id:"RtOLz8xU2tw", title:"Implementing a Custom Multisample Resolve"},
  387:{id:"SJRwEVr4HSw", title:"Further Attempts at Multisampled Depth Peeling"},
  388:{id:"qXS_GHgbNbU", title:"Successful Multisampled Depth-Peeling"},
  389:{id:"9iivQoWdsFk", title:"Adding Simple Lighting"},
  392:{id:"5XwOoh-k4AI", title:"Creating Lighting Textures"},
  393:{id:"QEJKHpqlTSs", title:"Planning Lighting from Depth Peels"},
  395:{id:"poQ4PZ_vQz0", title:"Basic Multigrid Lighting Down Iteration"},
  399:{id:"4LEFWEbrnPc", title:"Creating a CPU-side Lighting Testbed"},
  405:{id:"0b28L6WnqmI", title:"Crashing the Stream with a Fragment Shader"},
  406:{id:"ozEdHE2ie8o", title:"Getting a Graphics Debugger Working"},
  407:{id:"Lub0CXC_eWk", title:"Starting to Debug Volume Textures"},
  408:{id:"aRQ4aSUA5Gs", title:"Finishing Debugging Volume Textures"},
  441:{id:"-Wnx7KznmJU", title:"Never, Ever Update Your Development Tools. Ever."},
  442:{id:"Vodii00nBrA", title:"Getting NSight Working"},
  470:{id:"q6VHxmGoAuc", title:"Separating the Renderer Completely (Part 1)"},
  471:{id:"RS4kudtk0Xw", title:"Separating the Renderer Completely (Part 2)"},
  473:{id:"xzOU9RglmIg", title:"Removing Screen Coordinates from the Render Group"},
  475:{id:"EguT5zni4J4", title:"Abstracting the Renderer Interface"},
  476:{id:"05fgxEYTR5M", title:"Providing Convenient Camera Controls"},
  477:{id:"xEWV5zvCiho", title:"Changing to Single Dispatch Per Pass (Part 1)"},
  600:{id:"l05e2eBPREI", title:"Better AABB Normal Derivation"},
  601:{id:"01utCzOSruc", title:"Sketching Out the Walk Table Generator"},
  602:{id:"hOHIzAkMrIw", title:"Early Termination for the Grid Raytracer"},
  604:{id:"6rEaX9UmEcc", title:"Adding a Voxel Utility Struct"},
  605:{id:"KcUfAVOC13k", title:"Cleaning Up the Lighting Code"},
  609:{id:"yZnBUU-pQKE", title:"Reducing Light Contributions from Inaccessible Voxels"},
  611:{id:"MOqV_5x3qkg", title:"Examining the CPU Voxel Sampling"},
  615:{id:"wAfhYY4GSYU", title:"Optimized Grid Step Selection"},
  618:{id:"vwi-Tq0c64w", title:"Analyzing the Diffuse Blur"},
  619:{id:"5EukiraaNJ0", title:"Adding Asset Tag Hashes"},
  620:{id:"cucU4MuIVQI", title:"Asset Tag Usage Code"},
  621:{id:"l3018wbTGxY", title:"Asset Tags in the World Generator"},
  622:{id:"mMf380TZ9Xw", title:"Debugging Asset Tag Hashes"},
  623:{id:"Jmqh6zkd7j0", title:"Investigating a Lighting Bug"},
  624:{id:"aHPNZoXOe7A", title:"Turns Out It Really WAS a Feature"},
  626:{id:"f4ioc8-lDc0", title:"Cleaning Up Traversables"},
  627:{id:"07lWGBjnhS4", title:"Opening Doors with Tiles"},
  628:{id:"gj0ypC0RDF8", title:"Brains and Aprons"},
  629:{id:"i2apXO999EM", title:"Removing Entity Generators"},
  630:{id:"CVt1TBeI4q8", title:"Adding Interesting Tile Patterns"},
  631:{id:"kT9vWvBQA_8", title:"Revisiting Collision"},
  632:{id:"21wpPIVg6So", title:"Experimenting with Voxelized Collision"},
  633:{id:"8-qq8FANzhs", title:"Narrowing in on a Collision Scheme"},
  634:{id:"XoaNOeUB6oY", title:"Final Collision Resolution Design"},
  635:{id:"-0cd-pBC0zU", title:"Debugging Voxel Motion Stepping"},
  636:{id:"wVqFeFJvcKg", title:"Unembedding Colliding Objects"},
  637:{id:"HAHcu69HlK0", title:"Adding Collision Spheres"},
  638:{id:"8R4TvbuDrK8", title:"Recording Diagram Commands"},
  639:{id:"-3XleCNqp1s", title:"Drawing Debug Diagrams"},
  640:{id:"PZejeRCDT-M", title:"Investigating Corner Collisions"},
  641:{id:"76B73tx6g0g", title:"Voxel Flood Fill for Collision Search"},
  642:{id:"qDFhSyS6kes", title:"Debugging Voxel Collision Bounds"},
  643:{id:"HEU6qal7qD8", title:"Hunting for Collision Bugs"},
  644:{id:"p4CO7o2D-AI", title:"Stepping Through Diagrams"},
  647:{id:"uWCt4b4ukAA", title:"Debugging Simplified Lighting"},
  648:{id:"hNAuQyyuUtE", title:"Rebuilding Light Tables"},
  650:{id:"_CCjCvS88QM", title:"Debugging Light Sampling Locations"},
  657:{id:"Ax5vU4mXJ48", title:"Implementing Move Queues"},
  658:{id:"GxMz9U7FJ0E", title:"Handling Glove Collisions"},
  660:{id:"pNTpHAo5Pxw", title:"Randomized Overworld Layout"},
  661:{id:"mt4Z9RkylF0", title:"Connecting the Overworld Map"},
  662:{id:"F1b0daEyh2M", title:"Generating Entities from Layouts"},
  664:{id:"fUGCccR-B3c", title:"Simplifying Entity Storage Part II"},
  665:{id:"jcEMRyqJHEg", title:"Changing How Entities are Packed and Unpacked"},
  666:{id:"u0N9y5wVxpk", title:"Entity Packing and Unpacking"},
  667:{id:"vikZUmIFS8M", title:"Simplified Tile Occupancy Checking"},
};
const parseTime = s => s.split(":").reduce((a,x)=>a*60+(+x),0);
const fmtTime = t => { const h=Math.floor(t/3600), m=Math.floor(t%3600/60), s=t%60;
  return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(s).padStart(2,"0"); };

/* ---------- syntax highlighting + clickable symbols ---------- */
const KW = new Set("if else for while do return break continue switch case default struct enum typedef union static inline extern const sizeof void goto".split(" "));
const TY = new Set("int uint8 uint16 uint32 uint64 int8 int16 int32 int64 u8 u16 u32 u64 s32 s64 b32 b32x f32 r32 real32 real64 bool32 bool char float double umm memory_index __m128 __m128i f32 u32 f32_4x internal local_persist global_variable".split(" "));
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const DEFS = window.DEFS || {};

/* newest recorded definition of `name` that exists on or before `day` */
function versionOf(name, day){
  const d = DEFS[name]; if(!d) return null;
  let best = null; for(const v of d.versions){ if(v.day <= day) best = v; }
  return best;
}
/* "Arena" -> "memory_arena" for every `TYPE [*] Var` declaration in these lines */
function varTypes(lines, day){
  const map = {};
  const re = /\b([A-Za-z_]\w*)\b[\s*&]+([A-Za-z_]\w*)\b(?!\s*\()/g;
  for(const l of lines){
    const code = l.replace(/\/\/.*$/, ""); let m; re.lastIndex = 0;
    while((m = re.exec(code))){
      const T = m[1], V = m[2], d = DEFS[T];
      if(d && (d.kind === "struct" || d.kind === "typedef") && !(V in map) && !DEFS[V] && versionOf(T, day)) map[V] = T;
    }
  }
  return map;
}
/* defs_names.js says what each use of a name on one line means. Returns a function from a name
   to the entry for its next use: undefined = the ordinary box, null = none, "key" or {type} = that one */
function lineUses(names, line){
  const on = names && names["@lines"] && names["@lines"][line.trim()], count = {};
  return name => {
    if(!on || !Object.prototype.hasOwnProperty.call(on, name)) return undefined;
    const k = count[name] || 0, x = on[name][k]; count[name] = k + 1;
    return x === 0 ? undefined : x;
  };
}
function useAttrs(x, name, day){
  if(typeof x === "string") return ` data-n="${x}"`;
  return x && versionOf(x.type, day) ? ` data-n="${x.type}" data-v="${name}"` : "";
}
/* defs_uses.js (window.USES), made by tools/gen_uses.pl: for a day, file and line, the entry of each name on it.
   Its boxes join the others; a box that exists already stays as it is */
if(window.USES) for(const k in USES.boxes){
  if(DEFS[k]) continue;
  const p = k.split("~"), b = USES.boxes[k];   /* ~name~day~file~line */
  DEFS[k] = {kind: b[0], label: p[1], versions: [{day: 0, asof: +p[2], file: p[3], start: +p[4], text: b[1], glsl: !!b[2]}]};
}
function placeUses(day, file, lineNo){
  const f = window.USES && USES.at[day+"~"+file], on = f && f[lineNo], count = {};
  return !on ? null : name => {
    if(!Object.prototype.hasOwnProperty.call(on, name)) return 0;
    const k = count[name] || 0; count[name] = k + 1;
    const i = Array.isArray(on[name]) ? on[name][k] : on[name], key = i ? USES.keys[i-1] : 0;
    return key && key[0] === "=" ? {type: key.slice(1)} : key;   /* "=T": a variable of struct type T */
  };
}
const SWIZZLE = /^(?:[xyzw]{1,4}|[rgba]{1,4}|[stpq]{1,4})$/;
function symAttrs(name, ctx){
  if(name === ctx.skip) return "";
  /* defs_uses.js: what the name means at exactly this place in the source (shader code, and code inside boxes) */
  const at = ctx.at ? ctx.at(name) : 0;
  if(ctx.raw && at) return useAttrs(at, name, ctx.day);
  if(ctx.raw){   /* shader source (GLSL): its own variables, components after a dot, GLSL words; never C names */
    const own = ctx.glsl && Object.prototype.hasOwnProperty.call(ctx.glsl, name) ? ctx.glsl[name] : null;
    if(own) return ` data-n="${own}"`;
    if(ctx.afterDot) return SWIZZLE.test(name) ? ` data-n="GLSL.swizzle" data-v="${name}"` : "";
    return DEFS["GLSL."+name] ? ` data-n="GLSL.${name}"` : "";
  }
  const use = ctx.use ? ctx.use(name) : undefined;
  const known = use !== undefined ? useAttrs(use, name, ctx.day) : "";
  if(known) return known;
  if(at) return useAttrs(at, name, ctx.day);
  if(use !== undefined) return "";
  if(DEFS[name] && versionOf(name, ctx.day)) return ` data-n="${name}"`;
  const n = ctx.names && Object.prototype.hasOwnProperty.call(ctx.names, name) ? ctx.names[name] : null;   /* defs_names.js */
  if(n) return useAttrs(n, name, ctx.day);
  const T = ctx.vars[name];
  if(T && versionOf(T, ctx.day)) return ` data-n="${T}" data-v="${name}"`;
  return "";
}
function hl(line, ctx){
  ctx.use = lineUses(ctx.lines, line);
  const re = /(\/\/.*$|\/\*.*?(?:\*\/|$))|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)'|\bR"\w*\(.*$)|(^\s*#\s*\w+)|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d*)?(?:[eE][-+]?\d+)?[uUlLfF]*(?![\w.]))|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)/g;
  let out = "", last = 0, m;
  if(ctx.comment){   /* a comment that began on an earlier line */
    const e = line.indexOf("*/"), n = e < 0 ? line.length : e+2;
    out = `<span class="c">${esc(line.slice(0, n))}</span>`; last = re.lastIndex = n;
    if(e < 0) return out;
    ctx.comment = false;
  }
  while((m = re.exec(line))){
    out += esc(line.slice(last, m.index)); last = re.lastIndex;
    if(m[1]){ out += `<span class="c">${esc(m[1])}</span>`; ctx.comment = /^\/\*/.test(m[1]) && !/^\/\*[^]*\*\/$/.test(m[1]); }
    else if(m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if(m[3]){
      const dir = m[3].replace(/\s+/g, ""), lead = m[3].match(/^\s*/)[0];
      if(ctx.raw && DEFS["GLSL."+dir]) out += `${esc(lead)}<span class="p sym" data-n="GLSL.${dir}">${esc(m[3].slice(lead.length))}</span>`;
      else out += `<span class="p">${esc(m[3])}</span>`;
    }
    else if(m[4]) out += `<span class="n">${esc(m[4])}</span>`;
    else {
      const name = m[5] || m[6];
      if(KW.has(name)) out += `<span class="k">${name}</span>`;
      else {
        ctx.afterDot = line[m.index-1] === ".";
        const a = symAttrs(name, ctx);
        const base = m[5] ? "f" : TY.has(name) ? "t" : "";
        if(a) out += `<span class="${base} sym"${a}>${name}</span>`;
        else out += base ? `<span class="${base}">${name}</span>` : esc(name);
      }
    }
  }
  return out + esc(line.slice(last));
}
function parseRanges(spec){
  const set = new Set(); if(!spec) return set;
  spec.split(",").forEach(p=>{ const [a,b]=p.split("-").map(Number); for(let i=a;i<=(b||a);i++) set.add(i); });
  return set;
}
/* a GLSL declaration: "uniform mat4x4 Transform;", "smooth out vec2 FragUV;", "vec4 InVertex = ..." */
const GLSL_DECL = /^\s*((?:(?:uniform|in|out|smooth|flat|noperspective|centroid|const)\s+)*)(?:float|int|uint|bool|f32|s32|u32|[biu]?vec[234]|v[234]|mat[234](?:x[234])?|m[234]x[234]|sampler\w+)\s+([A-Za-z_]\w*)\s*(?:[=;\[]|$)/;
function codeBody(text, start, day, marks, skip, names, opt){
  opt = opt || {};
  let lines = text.split("\n");
  const ind = Math.min(...lines.filter(l=>l.trim()).map(l=>l.match(/^ */)[0].length));
  if(ind>0 && isFinite(ind)) lines = lines.map(l=>l.slice(Math.min(ind, l.match(/^ */)[0].length)));
  /* an excerpt with per-use entries needs no other source for its variables */
  const own = names && names["@lines"];
  const ctx = {day, skip: skip||"", lines: names, vars: own ? {} : varTypes(lines, day), names: own ? null : (window.NAMES && NAMES["*"])};
  /* text inside a C++ raw string is shader source (GLSL), not C. Each raw string is one shader;
     a variable declared in it opens a box with its declaring line */
  let rawEnd = null, scope = null;
  const raw = lines.map(l=>{
    const inRaw = rawEnd !== null || !!opt.glsl;
    if(rawEnd !== null && l.includes(rawEnd)) rawEnd = null;
    else if(rawEnd === null && !opt.glsl){ const m = l.match(/R"(\w*)\(/); if(m && !l.includes(")"+m[1]+'"', m.index)) rawEnd = ")"+m[1]+'"'; }
    return inRaw;
  });
  const scopes = raw.map((r,i)=>{
    if(!r){ scope = null; return null; }
    if(!scope) scope = {};
    const d = !opt.glsl && lines[i].replace(/\/\/.*$/, "").match(GLSL_DECL);
    if(d){
      const q = d[1], key = `~glsl~${opt.file||""}~${day}~${start+i}~${d[2]}`;
      if(!DEFS[key]) DEFS[key] = {kind: /uniform/.test(q) ? "uniform" : /\bin\b/.test(q) ? "shader input" : /\bout\b/.test(q) ? "shader output" : "shader variable",
        label: d[2], versions:[{day:0, asof:day, file:opt.file||"", start:start+i, text:lines[i].trim(), glsl:true}]};
      scope[d[2]] = key;
    }
    return scope;
  });
  return lines.map((l,i)=>{
    ctx.raw = raw[i]; ctx.glsl = scopes[i]; ctx.at = opt.file ? placeUses(day, opt.file, start+i) : null;
    return `<span class="ln${marks && marks.has(i+1)?" hl":""}"><i>${start+i}</i>${hl(l, ctx)||" "}</span>`;
  }).join("");
}
function renderInto(el, id, hlSpec){
  const sn = window.SNIPPETS[id]; if(!sn){ el.innerHTML=""; return; }
  el.dataset.day = sn.day;
  el.innerHTML = `<div class="chead"><span><b>${sn.file}</b></span><span>day ${sn.day} · line ${sn.start}</span></div>` +
                 `<code class="cbody">${codeBody(sn.text, sn.start, sn.day, parseRanges(hlSpec), null, window.NAMES && NAMES[id], {file: sn.file, glsl: sn.glsl})}</code>`;
}
function defHtml(name, v, varName, day){
  if(v.doc){ /* hand-written note (intrinsics): not source code, so no file or day */
    const lab = DEFS[name].label || name, s = varName ? `<b>${varName}</b> : <b>${lab}</b>` : `<b>${lab}</b>`;
    const I = window.INTR;
    /* names written as code in the note open their own box, as of the day of the place the note was opened from */
    const doc = (I && I.has(name) ? v.doc.replace(/<table>.*?<\/table>/, "") : v.doc).replace(/<code>([^<]*)<\/code>/g, (m,c)=>
      "<code>" + c.replace(/(?<![A-Za-z0-9_&#;])([A-Za-z_]\w*)(?![A-Za-z0-9_])/g, (w,n)=> n!==name && DEFS[n] && versionOf(n, day) ? `<span class="sym" data-n="${n}">${n}</span>` : w) + "</code>");
    return `<div class="chead"><span>${s}<em>${DEFS[name].kind}</em></span><span>explanation</span></div><div class="idoc">${doc}</div>` + (I ? I.html(name) : "");
  }
  const kind = DEFS[name].kind;
  if(v.parts){ /* several definitions share the name: show each with its own place */
    return `<div class="chead"><span><b>${name}</b><em>${kind}</em></span><span>${v.parts.length} definitions${v.parts.every(p=>/^#(if|elif) COMPILER_\w+$|^#else \(of #if COMPILER_\w+\)$/.test(p.cond||"")) ? ", one per compiler" : ""} · as of day ${v.day}</span></div>` +
      v.parts.map(p=>`<div class="dpart">${p.file}:${p.start}${p.cond ? ` · <code>${esc(p.cond)}</code>` : ""}</div><code class="cbody">${codeBody(p.text, p.start, v.day, null, name, null, {file: p.file})}</code>`).join("");
  }
  const shown = DEFS[name].label || name;
  const subject = varName ? `<b>${varName}</b> : <b>${shown}</b>` : `<b>${shown}</b>`;
  return `<div class="chead"><span>${subject}<em>${kind}</em></span><span>${v.file}:${v.start} · as of day ${v.asof || v.day}</span></div>` +
         `<code class="cbody">${codeBody(v.text, v.start, v.asof || v.day, null, shown, null, {file: v.file, glsl: v.glsl})}</code>`;
}
document.querySelectorAll("pre.code[data-snip]").forEach(el=>renderInto(el, el.dataset.snip, el.dataset.hl));
/* intrinsic and Windows names written as code in the running text get the same hover box as inside code blocks */
document.querySelectorAll("#article code").forEach(c=>{
  if(c.closest("pre, .viz") || c.children.length) return;
  if(/[\/.]/.test(c.textContent) && DEFS[c.textContent]){   /* a file name with its own box, such as gl/gl.h */
    c.innerHTML = `<span class="sym" data-n="${esc(c.textContent)}">${esc(c.textContent)}</span>`;
    c.classList.add("symhost"); c.dataset.day = 9999; return;
  }
  const use = lineUses(window.NAMES && NAMES.text, c.textContent);
  const html = esc(c.textContent).replace(/(?<![A-Za-z0-9_])([A-Za-z_]\w*)(?![A-Za-z0-9_])/g, (m,n)=> {
    const u = use(n);
    if(u !== undefined){ const a = useAttrs(u, n, 9999); return a ? `<span class="sym"${a}>${n}</span>` : m; }
    if(DEFS[n]) return `<span class="sym" data-n="${n}">${n}</span>`;
    const x = window.NAMES && Object.prototype.hasOwnProperty.call(NAMES["*"], n) ? NAMES["*"][n] : null;
    if(typeof x === "string") return `<span class="sym" data-n="${x}">${n}</span>`;
    return x && DEFS[x.type] ? `<span class="sym" data-n="${x.type}" data-v="${n}">${n}</span>` : m;
  });
  if(html === esc(c.textContent)) return;
  c.innerHTML = html; c.classList.add("symhost"); c.dataset.day = 9999;   /* these notes are not tied to a day */
});

/* ---------- video: YouTube players, made on demand ---------- */
const vcard=document.getElementById("vcard"), wire=document.getElementById("wire"),
      wpath=document.getElementById("wpath"), wdot=document.getElementById("wdot"),
      vstate=document.getElementById("vstate");
let player=null, playerReady=false, soundOK=false, pinned=false, activeEl=null, pending=null,
    showTimer=null, rafId=0, blockedTimer=null;

/* Nothing is requested from YouTube until a video is first asked for (a tag is hovered, focused
   or pressed) or preloading is switched on. One player is made then; a second one only for
   preloading: it sits hidden, loads the moment nearest to the middle of the window and pauses. */
const slots = []; let act = null, apiState = 0;   /* 0 not asked for, 1 loading, 2 ready */
const vwrapEl = document.getElementById("vwrap");
function ensurePlayers(){
  if(apiState===2){ while(slots.length < (preload?2:1)) addSlot(); return; }
  if(apiState===1) return;
  apiState = 1;
  const tag = document.createElement("script"); tag.src = "https://www.youtube.com/iframe_api";
  tag.onerror = ()=>{ apiState=0; tag.remove(); if(pending) setState("YouTube could not be reached"); };
  document.head.appendChild(tag);
}
window.onYouTubeIframeAPIReady = () => { apiState=2; ensurePlayers(); };
function addSlot(){
  const div = document.createElement("div"); div.className="pslot";
  const host = document.createElement("div"); div.appendChild(host);
  vwrapEl.insertBefore(div, vstate);
  const s = {div, p:null, ready:false, vid:null, key:null, warming:false};
  slots.push(s);
  s.p = new YT.Player(host, {
    host:"https://www.youtube-nocookie.com",
    width:"100%", height:"100%",
    playerVars:{playsinline:1, rel:0, modestbranding:1, controls:1, enablejsapi:1, origin:location.origin},
    events:{
      onReady:()=>{
        s.ready=true;
        if(!act){ act=s; s.div.classList.add("on"); player=s.p; playerReady=true; }
        if(pending){ const p=pending; pending=null; if(activeEl) placeCard(activeEl); playMoment(p.id,p.t); }
        scheduleWarm();
      },
      onStateChange:e=>{
        if(e.data===YT.PlayerState.PLAYING){
          if(s.warming){ setTimeout(()=>{ if(s.warming){ s.warming=false; try{ s.p.pauseVideo(); }catch(_){} warmDone(); } }, 1800); }
          else if(!vcard.classList.contains("show")){ try{ s.p.pauseVideo(); }catch(_){} }   /* the card closed while it was still loading */
          else if(s===act){ setState(""); clearTimeout(blockedTimer); applyQuality(); }
        }
      },
      onPlaybackQualityChange:e=>{ if(s===act) showActualQuality(e.data); }
    }
  });
}
function activate(s){
  if(act!==s){ if(act) act.div.classList.remove("on"); s.div.classList.add("on"); act=s; player=s.p; }
}

/* ---- background preloading, off unless the reader switches it on ---- */
const preBox = document.getElementById("pre");
let preload = false; try{ const s=localStorage.getItem("hmhPreload"); if(s!==null) preload = s==="1"; }catch(_){}
preBox.checked = preload;
let warmBusy=false, warmT=null, warmGuard=null;
function scheduleWarm(){ clearTimeout(warmT); if(preload) warmT=setTimeout(runWarm, 700); }
function warmDone(){ warmBusy=false; clearTimeout(warmGuard); scheduleWarm(); }
function runWarm(){
  if(!preload || warmBusy || vcard.classList.contains("show") || !slots.some(s=>s.ready)) return;
  const mid = innerHeight/2;
  const refs = [...document.querySelectorAll(".vref")].map(el=>{ const r=el.getBoundingClientRect(); return {el, d:Math.abs((r.top+r.bottom)/2-mid)}; }).sort((a,b)=>a.d-b.d);
  const near = refs.find(({el})=>VIDEOS[+el.dataset.day]); if(!near) return;
  const id=VIDEOS[+near.el.dataset.day].id, t=parseTime(near.el.dataset.t);
  if(slots.some(s=>s.vid===id)) return;   /* a player already holds this video and only has to jump */
  const spare = slots.find(s=>s.ready && s!==act); if(!spare) return;
  warmBusy=true; spare.warming=true; spare.vid=id; spare.key=id+"@"+t;
  try{ spare.p.mute(); spare.p.loadVideoById({videoId:id, startSeconds:t, suggestedQuality:QUALS[qIdx][1]}); }catch(_){}
  clearTimeout(warmGuard);
  warmGuard=setTimeout(()=>{ if(spare.warming){ spare.warming=false; spare.key=null; try{ spare.p.pauseVideo(); }catch(_){} } warmBusy=false; scheduleWarm(); }, 9000);
}
preBox.addEventListener("change",()=>{
  preload = preBox.checked;
  try{ localStorage.setItem("hmhPreload", preload?"1":"0"); }catch(_){}
  if(preload){ ensurePlayers(); scheduleWarm(); }
  else { clearTimeout(warmT); clearTimeout(warmGuard); warmBusy=false;
    slots.forEach(s=>{ if(s!==act && s.ready){ s.warming=false; s.key=null; try{ s.p.pauseVideo(); }catch(_){} } }); }
});
addEventListener("scroll", scheduleWarm, {passive:true});
if(preload) ensurePlayers();

/* ---- quality: a preference we ask YouTube for; it has the last word ---- */
const CARD_PX = [640,640,854,1280,1920];
const QUALS = [["auto","default"],["360p","medium"],["480p","large"],["720p","hd720"],["1080p","hd1080"]];
const QNAME = {tiny:"144p",small:"240p",medium:"360p",large:"480p",hd720:"720p",hd1080:"1080p",hd1440:"1440p",highres:"2160p"};
const qSlider = document.getElementById("q"), qOut = document.getElementById("qout");
let qIdx = 3; try{ const s=localStorage.getItem("hmhQuality"); if(s!==null) qIdx=Math.max(0,Math.min(4,+s)); }catch(_){}
qSlider.value = qIdx;
function qLabel(){
  if(qIdx===0) return "auto (YouTube decides)";
  const full = CARD_PX[qIdx] / (window.devicePixelRatio || 1), got = cardW();
  return "ask for "+QUALS[qIdx][0] + (got < full-1 ? " · window too small for 1:1 ("+Math.round(got*(window.devicePixelRatio||1))+"px wide)" : " · 1:1 frame");
}
qOut.textContent = qLabel();
function showActualQuality(q){ const el=document.getElementById("vq"); el.textContent = QNAME[q] ? "▸ "+QNAME[q] : ""; }
function applyQuality(){
  if(!playerReady) return;
  const q = QUALS[qIdx][1];
  try{
    if(q==="default"){ player.setPlaybackQuality("default"); }
    else { player.setPlaybackQuality(q); }
    showActualQuality(player.getPlaybackQuality());
  }catch(_){}
}
qSlider.addEventListener("input",()=>{
  qIdx=+qSlider.value; qOut.textContent=qLabel();
  try{ localStorage.setItem("hmhQuality", String(qIdx)); }catch(_){}
  if(activeEl) placeCard(activeEl);
  applyQuality();
});
function setState(msg){ vstate.textContent=msg; vstate.classList.toggle("on", !!msg); }

function playMoment(id, t){
  if(!playerReady){ pending={id,t}; setState("loading player…"); ensurePlayers(); return; }
  const key = id+"@"+t;
  /* a player that holds this moment wins, then one that holds this video (it only has to jump), then the current one */
  const s = slots.find(x=>x.ready && x.key===key) || slots.find(x=>x.ready && x.vid===id) || act;
  if(s.warming){ s.warming=false; if(warmBusy) warmDone(); }
  activate(s);
  if(soundOK){ player.unMute(); player.setVolume(85); } else { player.mute(); }
  if(s.vid===id){ player.seekTo(t,true); player.playVideo(); }
  else { player.loadVideoById({videoId:id, startSeconds:t, suggestedQuality:QUALS[qIdx][1]}); s.vid=id; }
  s.key = key;
  applyQuality();
  setState("buffering…");
  clearTimeout(blockedTimer);
  blockedTimer=setTimeout(()=>{ const s=player.getPlayerState(); if(s!==1 && s!==3) setState("autoplay blocked: click the tag"); }, 2500);
}

/* YouTube picks its quality from the player's size, so card width follows the slider */
/* one video pixel per screen pixel: 1080p = 1920 device pixels wide (fewer CSS px on a HiDPI screen);
   shrunk only when the window cannot hold that */
function cardW(){
  const want = CARD_PX[qIdx] / (window.devicePixelRatio || 1);
  const fitH = (innerHeight - 40 - 36) * 16/9;           /* leave room for the card's header */
  return Math.floor(Math.max(320, Math.min(want, innerWidth - 24, fitH)));
}
function placeCard(el){
  const r = el.getBoundingClientRect(), art = document.getElementById("article").getBoundingClientRect();
  /* the usual place: in the margin beside the text, fully on screen */
  let w = cardW(), h = Math.round(36 + (w-2)*9/16 + 2);   /* header + 16:9 frame, known before layout settles */
  let left = Math.max(12, Math.min(innerWidth - w - 12, art.right + 48));
  let top  = Math.max(8, Math.min(Math.max(56, r.top - 40), innerHeight - h - 12));
  /* no room for that without covering the tag (tablets, narrow windows): dock at the bottom of the window */
  const pad = 12, docked = left < r.right + pad && left + w > r.left - pad && top < r.bottom + pad && top + h > r.top - pad;
  if(docked){
    w = Math.floor(Math.max(280, Math.min(innerWidth - 24, 760, ((innerHeight * 0.46) - 38) * 16/9)));
    h = Math.round(36 + (w-2)*9/16 + 2);
    left = Math.round((innerWidth - w) / 2); top = innerHeight - h - 12;
  }
  vcard.classList.toggle("docked", docked);
  vcard.style.width = w+"px";
  /* give the player real pixel dimensions: YouTube sizes its stream choice from them */
  try{ if(playerReady) player.setSize(w-2, Math.round((w-2)*9/16)); }catch(_){}
  vcard.style.left = left+"px"; vcard.style.top = top+"px";
  return {docked, top};
}
function drawWire(){
  if(!activeEl || !vcard.classList.contains("show")){ return; }
  const a = activeEl.getBoundingClientRect(), c = vcard.getBoundingClientRect();
  /* leave the tag toward the card, whichever side the card ended up on */
  let x1, y1, x2, y2, d;
  const cy = Math.min(Math.max(a.top + a.height/2, c.top + 18), c.bottom - 18);
  if(vcard.classList.contains("docked") && c.top >= a.bottom){
    /* docked below: leave the tag downward, bow gently outward, land upright on the card */
    const mid = c.left + c.width/2;
    x1 = a.left + a.width/2; y1 = a.bottom;
    x2 = Math.min(Math.max(mid + (x1 - mid)*0.3, c.left + 40), c.right - 40); y2 = c.top;
    const dy = y2 - y1, s = (x1 < mid ? -1 : 1) * Math.min(80, dy*0.22);
    d = `M${x1},${y1} C${x1 + s},${y1 + dy*0.4} ${x2 + s*0.5},${y2 - dy*0.6} ${x2},${y2}`;
  }
  else   if(c.left >= a.right + 16){ x1=a.right; y1=a.top+a.height/2; x2=c.left; y2=Math.min(c.top+18, c.bottom-18); const k=Math.max(40,(x2-x1)/2); d=`M${x1},${y1} C${x1+k},${y1} ${x2-k},${y2} ${x2},${y2}`; }
  else if(c.right <= a.left - 16){ x1=a.left; y1=a.top+a.height/2; x2=c.right; y2=Math.min(c.top+18, c.bottom-18); const k=Math.max(40,(x1-x2)/2); d=`M${x1},${y1} C${x1-k},${y1} ${x2+k},${y2} ${x2},${y2}`; }
  else if(c.top >= a.bottom){ x1=a.left+a.width/2; y1=a.bottom; x2=Math.min(Math.max(x1, c.left+30), c.right-30); y2=c.top; const k=Math.max(30,(y2-y1)/2); d=`M${x1},${y1} C${x1},${y1+k} ${x2},${y2-k} ${x2},${y2}`; }
  else { x1=a.left+a.width/2; y1=a.top; x2=Math.min(Math.max(x1, c.left+30), c.right-30); y2=c.bottom; const k=Math.max(30,(y1-y2)/2); d=`M${x1},${y1} C${x1},${y1-k} ${x2},${y2+k} ${x2},${y2}`; }
  wpath.setAttribute("d", d);
  wdot.setAttribute("cx", x1); wdot.setAttribute("cy", y1);
  rafId = requestAnimationFrame(drawWire);
}
function showVideo(el){
  /* hovered first, then pressed: the press focuses the tag and then clicks it, and each of those calls this again;
     the card is already open on this moment, so leave the running video alone */
  if(activeEl===el && vcard.classList.contains("show")) return;
  hideCode(true);
  const day=+el.dataset.day, v=VIDEOS[day]; if(!v) return;
  const t=parseTime(el.dataset.t);
  if(activeEl && activeEl!==el) activeEl.classList.remove("active");
  activeEl=el; el.classList.add("active");
  document.getElementById("vt").textContent = (day ? "Day "+day : "Trailer")+" · "+fmtTime(t);
  document.getElementById("vl").textContent = el.dataset.label || v.title;
  const yt = document.getElementById("vyt"); yt.href = `https://www.youtube.com/watch?v=${v.id}&t=${t}s`;
  vcard.classList.add("show"); wire.classList.add("show");
  const pos = placeCard(el);
  /* docked card would hide the tag: scroll the tag up above it and keep the card open */
  if(pos.docked){
    const a = el.getBoundingClientRect(), room = pos.top - 36;
    if(a.bottom > room){ pinned = true; scrollBy({top: a.bottom - room + Math.min(120, room*0.25), behavior:"smooth"}); }
  }
  cancelAnimationFrame(rafId); drawWire();
  playMoment(v.id, t);
}
function hideVideo(force){
  if(pinned && !force) return;
  pinned=false; pending=null;
  clearTimeout(showTimer); clearTimeout(blockedTimer);
  vcard.classList.remove("show"); wire.classList.remove("show");
  if(activeEl){ activeEl.classList.remove("active"); activeEl=null; }
  cancelAnimationFrame(rafId);
  if(playerReady) try{ player.pauseVideo(); }catch(e){}
  setState(""); scheduleWarm();
}
/* close button, shown only when the card is docked (touch screens have no Escape key) */
{ const x = document.createElement("button"); x.type = "button"; x.className = "vclose"; x.textContent = "×";
  x.title = "Close video"; x.setAttribute("aria-label", "Close video");
  x.addEventListener("click", ()=>hideVideo(true)); document.getElementById("vhead").append(x); }
window.wireVrefs = root => root.querySelectorAll(".vref").forEach(el=>{
  const day=+el.dataset.day, v=VIDEOS[day];
  if(v) el.href = `https://www.youtube.com/watch?v=${v.id}&t=${parseTime(el.dataset.t)}s`;
  el.addEventListener("mouseenter",()=>{ clearTimeout(showTimer); showTimer=setTimeout(()=>showVideo(el), 90); });
  el.addEventListener("mouseleave",()=>{ clearTimeout(showTimer); hideVideo(false); });
  el.addEventListener("focus",()=>showVideo(el)); el.addEventListener("blur",()=>hideVideo(false));
  el.addEventListener("click",e=>{ e.preventDefault(); soundOK=true; document.getElementById("banner").classList.add("off"); pinned=true; showVideo(el); });
});
window.wireVrefs(document);
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ hideVideo(true); hideCode(true); } });
document.addEventListener("pointerdown",e=>{
  if(!soundOK){ soundOK=true; document.getElementById("banner").classList.add("off");
    if(playerReady && vcard.classList.contains("show")){ player.unMute(); player.setVolume(85); } }
  if(pinned && !vcard.contains(e.target) && !(e.target.closest && e.target.closest(".vref"))) hideVideo(true);
}, true);

/* ---------- code popup (level 0) ---------- */
const cpop=document.getElementById("cpop"); let cTimer=null, cActive=null, cPinned=false;
let cPath=null, cRaf=0;   /* the line from the term to the box */
function showCode(el){
  hideVideo(true); closeDefs(1);
  if(cActive && cActive!==el) cActive.classList.remove("active");
  cActive=el; el.classList.add("active");
  renderInto(cpop, el.dataset.snip, el.dataset.hl);
  cpop.classList.add("show");
  placeCode(el);
  const first=cpop.querySelector(".ln.hl"); if(first) cpop.scrollTop = Math.max(0, first.offsetTop-60);
  cancelAnimationFrame(cRaf); drawCodeWire();
}
/* a curve from the term to the box, like the other boxes have; none if the box covers the term */
function drawCodeWire(){
  if(!cActive || !cpop.classList.contains("show")) return;
  if(!cActive.isConnected){ hideCode(true); return; }   /* a diagram has replaced the term: nothing left to point at */
  if(!cPath) cPath=wireLayer(44);                      /* just below the code box (45) */
  const a=cActive.getBoundingClientRect(), c=cpop.getBoundingClientRect();
  const midX=x=>Math.min(Math.max(x, c.left+30), c.right-30);
  let p="", x1, y1, x2, y2, k;
  if(c.top >= a.bottom + 8){ x1=a.left+a.width/2; y1=a.bottom; x2=midX(x1); y2=c.top; k=(y2-y1)/2; p=`M${x1},${y1} C${x1},${y1+k} ${x2},${y2-k} ${x2},${y2}`; }
  else if(c.bottom <= a.top - 8){ x1=a.left+a.width/2; y1=a.top; x2=midX(x1); y2=c.bottom; k=(y1-y2)/2; p=`M${x1},${y1} C${x1},${y1-k} ${x2},${y2+k} ${x2},${y2}`; }
  else if(c.left >= a.right + 16){ x1=a.right; y1=a.top+a.height/2; x2=c.left; y2=Math.min(c.top+18, c.bottom-18); k=Math.max(40,(x2-x1)/2); p=`M${x1},${y1} C${x1+k},${y1} ${x2-k},${y2} ${x2},${y2}`; }
  else if(c.right <= a.left - 16){ x1=a.left; y1=a.top+a.height/2; x2=c.right; y2=Math.min(c.top+18, c.bottom-18); k=Math.max(40,(x1-x2)/2); p=`M${x1},${y1} C${x1-k},${y1} ${x2+k},${y2} ${x2},${y2}`; }
  cPath.setAttribute("d", p);
  cRaf=requestAnimationFrame(drawCodeWire);
}
function placeCode(el){
  const r=el.getBoundingClientRect(), w=cpop.offsetWidth, h=cpop.offsetHeight;
  let left=Math.max(16, Math.min(r.left, innerWidth-w-16));
  let top=r.bottom+34; if(top+h>innerHeight-12) top=Math.max(12, Math.min(r.top-h-34, innerHeight-h-12));
  cpop.style.left=left+"px"; cpop.style.top=top+"px";
}
function hideCode(force){
  if(cPinned && !force) return; cPinned=false;
  clearTimeout(cTimer); closeDefs(1);
  cancelAnimationFrame(cRaf); if(cPath) cPath.setAttribute("d","");
  cpop.classList.remove("show"); if(cActive){cActive.classList.remove("active"); cActive=null;}
}
document.querySelectorAll(".cref[data-snip]").forEach(el=>{
  el.addEventListener("mouseenter",()=>{ clearTimeout(cTimer); cTimer=setTimeout(()=>showCode(el),70); });
  el.addEventListener("click",()=>{ cPinned=true; showCode(el); });
});

/* ---------- definition popups (levels 1, 2, ...) with connector lines ---------- */
const wire2 = document.getElementById("wire2");
/* every connecting line has its own layer, just below the box it leads to: a later box covers the earlier lines,
   and a box's own line ends at its edge instead of crossing its text. It still lies over the box it starts from. */
function wireLayer(z){
  const ns="http://www.w3.org/2000/svg", svg=document.createElementNS(ns,"svg"), p=document.createElementNS(ns,"path");
  svg.setAttribute("class","wlayer"); svg.style.zIndex=z; svg.appendChild(p); document.body.appendChild(svg); return p;
}
const dropWire = p => { if(p && p.parentNode) p.parentNode.remove(); };
const dstack = [];            // dstack[level-1] = {el, owner, path, side}
let wireRaf2 = 0, hov = null, openT = null, pruneT = null;
let pinLevel = 0, pinHeldCode = false;   /* boxes 1..pinLevel were clicked and stay open */
const containerOf = el => el.closest(".dpop, #cpop, pre.code, .viz[data-day], code.symhost");
const levelOf = c => c.classList.contains("dpop") ? +c.dataset.level : 0;

function closeDefs(fromLevel){
  while(dstack.length >= fromLevel){
    const d = dstack.pop(); d.el.remove(); dropWire(d.path); d.owner.classList.remove("symactive");
  }
  setPin(Math.min(pinLevel, dstack.length));
  if(!dstack.length) cancelAnimationFrame(wireRaf2);
}
function setPin(level){
  pinLevel = level;
  dstack.forEach((d,i)=>d.el.classList.toggle("pinned", i < level));
  if(!level) pinHeldCode = false;
}
function placeDef(d){
  d.el.style.maxWidth = "";
  const r = d.owner.getBoundingClientRect(), cr = containerOf(d.owner).getBoundingClientRect();
  let w = d.el.offsetWidth, h = d.el.offsetHeight; const gap = 44;
  /* zig-zag: beside the parent if there is room, else stepped below it, else left, else beyond
     everything already open; a candidate is only taken if it overlaps no open box */
  const used = [cpop.classList.contains("show") ? cpop.getBoundingClientRect() : null,
                ...dstack.slice(0, dstack.indexOf(d)).map(x=>x.el.getBoundingClientRect())].filter(Boolean);
  const hit = (L,T)=>used.some(u=>L < u.right+8 && L+w > u.left-8 && T < u.bottom+8 && T+h > u.top-8);
  const onScreen = (L,T)=>L >= 12 && L + w <= innerWidth - 12 && T >= 12 && T + h <= innerHeight - 12;
  const clampT = t=>Math.max(12, Math.min(t, innerHeight - h - 12));
  const clampL = x=>Math.max(12, Math.min(x, innerWidth - w - 12));
  const first = Math.min(cr.left, ...used.map(u=>u.left)), last = Math.max(cr.right, ...used.map(u=>u.right));
  const around = ()=>{ const top = clampT(Math.max(64, r.top - 24)); return [
    ["right", cr.right + gap, top],
    ["below", clampL(cr.left + 48), cr.bottom + gap],
    ["left",  cr.left - gap - w, top],
    ["above", clampL(cr.left + 48), cr.top - gap - h],
    ["left",  first - gap - w, top],
    ["right", last + gap, top]
  ]; };
  let pick = around().find(([,L,T])=>onScreen(L,T) && !hit(L,T));
  if(!pick){ /* a narrower box (long lines wrap) may still fit in the wider free strip */
    const room = Math.floor(Math.max(first, innerWidth - last) - gap - 14);
    if(used.length && room >= 380 && room < w){   /* the first box is never squeezed */
      d.el.style.maxWidth = room + "px"; w = d.el.offsetWidth; h = d.el.offsetHeight;
      pick = around().find(([,L,T])=>onScreen(L,T) && !hit(L,T));
      if(!pick){ d.el.style.maxWidth = ""; w = d.el.offsetWidth; h = d.el.offsetHeight; }
    }
  }
  if(!pick){ /* no free spot: hide as little of the open boxes as possible, and never the name itself */
    const covers = (L,T)=>L < r.right && L+w > r.left && T < r.bottom && T+h > r.top;
    const hidden = (L,T)=>used.reduce((a,u)=>a + Math.max(0, Math.min(L+w,u.right) - Math.max(L,u.left)) * Math.max(0, Math.min(T+h,u.bottom) - Math.max(T,u.top)), 0);
    const tries = [["right", r.right + gap, clampT(r.top - 24)], ["left", r.left - gap - w, clampT(r.top - 24)],
                   ["below", clampL(r.left - 40), r.bottom + 14], ["above", clampL(r.left - 40), r.top - 14 - h],
                   ["left", clampL(first - gap - w), clampT(r.top - 24)], ["right", clampL(last + gap), clampT(r.top - 24)]]
      .filter(([,L,T])=>onScreen(L,T) && !covers(L,T));
    for(const t of tries){ if(!pick || hidden(t[1],t[2]) < hidden(pick[1],pick[2])) pick = t; }
  }
  if(!pick) pick = ["below", clampL(cr.left + 48), clampT(cr.bottom + gap)];   /* too big for any side */
  const [side, left, top] = pick;
  d.el.style.left = left + "px"; d.el.style.top = top + "px"; d.side = side;
}
function drawWires(){
  const gone = dstack.findIndex(d=>!d.owner.isConnected || (d.owner.checkVisibility && !d.owner.checkVisibility()));   /* the name it belongs to left the page or was hidden (code swapped out): close it */
  if(gone >= 0) closeDefs(gone + 1);
  for(const d of dstack){
    const r = d.owner.getBoundingClientRect(), c = d.el.getBoundingClientRect();
    let p, x1, y1, x2, y2, k;
    if(d.side === "right"){ x1=r.right; y1=r.top+r.height/2; x2=c.left; y2=c.top+18; k=Math.max(40,(x2-x1)/2); p=`M${x1},${y1} C${x1+k},${y1} ${x2-k},${y2} ${x2},${y2}`; }
    else if(d.side === "left"){ x1=r.left; y1=r.top+r.height/2; x2=c.right; y2=c.top+18; k=Math.max(40,(x1-x2)/2); p=`M${x1},${y1} C${x1-k},${y1} ${x2+k},${y2} ${x2},${y2}`; }
    else if(d.side === "below"){ x1=r.left+r.width/2; y1=r.bottom; x2=c.left+Math.min(40,c.width/2); y2=c.top; k=Math.max(30,(y2-y1)/2); p=`M${x1},${y1} C${x1},${y1+k} ${x2},${y2-k} ${x2},${y2}`; }
    else { x1=r.left+r.width/2; y1=r.top; x2=c.left+Math.min(40,c.width/2); y2=c.bottom; k=Math.max(30,(y1-y2)/2); p=`M${x1},${y1} C${x1},${y1-k} ${x2},${y2+k} ${x2},${y2}`; }
    d.path.setAttribute("d", p);
  }
  if(dstack.length) wireRaf2 = requestAnimationFrame(drawWires);
}
function openDef(sym){
  const cont = containerOf(sym); if(!cont) return;
  const level = levelOf(cont) + 1;
  if(dstack[level-1] && dstack[level-1].owner === sym) return;
  if(level <= pinLevel) return;            /* hovering never displaces a box that was clicked open */
  closeDefs(level);
  const name = sym.dataset.n, v = versionOf(name, +cont.dataset.day); if(!v) return;
  const el = document.createElement("div");
  const day = v.doc ? +cont.dataset.day : (v.asof || v.day);   /* a note has no day of its own */
  el.className = "dpop"; el.dataset.level = level; el.dataset.day = day; el.style.zIndex = 46 + 2*level;   /* two apart: its line goes in between */
  el.innerHTML = defHtml(name, v, sym.dataset.v, day);
  document.body.appendChild(el);
  if(window.INTR) INTR.mount(el);
  const path = wireLayer(45 + 2*level);
  sym.classList.add("symactive");
  const d = {el, owner: sym, path, side: "right"}; dstack.push(d);
  placeDef(d);
  requestAnimationFrame(()=>el.classList.add("show"));
  cancelAnimationFrame(wireRaf2); drawWires();
}
/* which popup levels stay open for whatever the mouse is over */
function keepLevel(h){
  if(!h) return 0;
  if(h.classList.contains("dpop")) return +h.dataset.level;
  if(h.classList.contains("sym")){ const c = levelOf(containerOf(h)), d = dstack[c]; return (d && d.owner === h) ? c + 1 : c; }
  return 0;
}
document.addEventListener("mouseover", e=>{
  const t = e.target.closest ? e.target.closest(".sym, .dpop, #cpop, pre.code, .cref") : null;
  const inChain = e.target.closest && e.target.closest(".dpop, #cpop, .cref");
  if(inChain) clearTimeout(cTimer);
  else if(cActive && !cPinned){ clearTimeout(cTimer); cTimer = setTimeout(()=>hideCode(false), 350); }
  if(t === hov) return;
  hov = t; clearTimeout(openT); clearTimeout(pruneT);
  if(t && t.classList.contains("sym")) openT = setTimeout(()=>openDef(t), 110);
  const quick = t && (t.classList.contains("sym") || t.classList.contains("dpop"));
  pruneT = setTimeout(()=>closeDefs(Math.max(keepLevel(hov), pinLevel) + 1), quick ? 130 : 400);
});
/* click a name to keep its box (and the ones leading to it) open; click it again to let go,
   click elsewhere or press Escape to close. Clicking inside a box keeps that box too. */
document.addEventListener("click", e=>{
  if(!e.target.closest) return;
  const sym = e.target.closest(".sym"), box = e.target.closest(".dpop");
  if(sym){
    const cont = containerOf(sym); if(!cont) return;
    e.preventDefault(); e.stopPropagation();   /* a name in a diagram line must not also change the step */
    clearTimeout(openT); clearTimeout(pruneT);
    const level = levelOf(cont) + 1, open = dstack[level-1];
    if(open && open.owner === sym && pinLevel >= level){ setPin(level-1); return; }
    setPin(Math.min(pinLevel, level-1));
    openDef(sym);
    if(dstack[level-1] && dstack[level-1].owner === sym) setPin(level);
  }
  else if(box) setPin(Math.max(pinLevel, +box.dataset.level));
  else if(!e.target.closest("#cpop, .cref")){
    setPin(0); closeDefs(1); hideCode(true);   /* however the code window was kept open */
    return;
  }
  /* a kept box that started in the code window keeps that window open as well */
  if(!cPinned && pinLevel && dstack[0].owner.closest("#cpop")) cPinned = pinHeldCode = true;
}, true);

addEventListener("scroll",()=>{ closeDefs(pinLevel + 1); if(cActive && !cPinned) hideCode(true); }, {passive:true});
addEventListener("resize",()=>{ /* open boxes follow the window */
  if(activeEl) placeCard(activeEl);
  if(cActive) placeCode(cActive);
  dstack.forEach(placeDef);
  if(qBox) placeQ();
  qOut.textContent=qLabel(); });

/* ---------- community question popup: hover a Qn tag, box joined by a curve ---------- */
let qEl=null, qBox=null, qPath=null, qOpenT=null, qCloseT=null, qRaf=0, qPinned=false;
function hideQ(){
  qPinned=false;
  clearTimeout(qOpenT); clearTimeout(qCloseT); cancelAnimationFrame(qRaf);
  if(qBox){ qBox.remove(); dropWire(qPath); qBox=qPath=qEl=null; }
}
function drawQ(){
  if(!qBox) return;
  const a=qEl.getBoundingClientRect(), c=qBox.getBoundingClientRect(), cy=a.top+a.height/2;
  let x1,y1,x2,y2,k,p;
  if(c.left >= a.right+16){ x1=a.right; y1=cy; x2=c.left; y2=c.top+18; k=Math.max(40,(x2-x1)/2); p=`M${x1},${y1} C${x1+k},${y1} ${x2-k},${y2} ${x2},${y2}`; }
  else { const below=c.top >= a.bottom; x1=a.left+a.width/2; y1=below?a.bottom:a.top; x2=Math.min(Math.max(x1,c.left+30),c.right-30); y2=below?c.top:c.bottom;
    k=(y2-y1)/2; p=`M${x1},${y1} C${x1},${y1+k} ${x2},${y2-k} ${x2},${y2}`; }
  qPath.setAttribute("d",p);
  qRaf=requestAnimationFrame(drawQ);
}
function showQ(a){
  if(qEl===a) return;
  const src=document.querySelector(a.dataset.q || a.getAttribute("href")); if(!src) return;
  hideQ(); hideVideo(true); hideCode(true);
  qEl=a; qBox=src.cloneNode(true); qBox.removeAttribute("id"); qBox.removeAttribute("hidden"); qBox.classList.add("qpop");
  document.body.appendChild(qBox);
  qPath=wireLayer(46);                                  /* just below the box (47) */
  placeQ();
  qBox.addEventListener("mouseenter",()=>clearTimeout(qCloseT));
  qBox.addEventListener("mouseleave",closeQSoon);
  drawQ();
}
function placeQ(){
  const a=qEl, r=a.getBoundingClientRect(), art=document.getElementById("article").getBoundingClientRect();
  const w=qBox.offsetWidth, h=qBox.offsetHeight, clampT=t=>Math.max(8,Math.min(t,innerHeight-h-12));
  let left=art.right+40, top=clampT(r.top-30);          /* margin beside the text if it fits */
  if(left+w > innerWidth-12){                            /* otherwise under or over the tag */
    left=Math.max(12,Math.min(r.left-w/2, innerWidth-w-12));
    top = r.bottom+34+h <= innerHeight-12 ? r.bottom+34 : clampT(r.top-34-h);
  }
  qBox.style.left=left+"px"; qBox.style.top=top+"px";
}
function closeQSoon(){ if(qPinned) return; clearTimeout(qOpenT); clearTimeout(qCloseT); qCloseT=setTimeout(hideQ,300); }
document.querySelectorAll("a.fn, .qref").forEach(a=>{
  a.addEventListener("mouseenter",()=>{ clearTimeout(qCloseT); qOpenT=setTimeout(()=>showQ(a),90); });
  a.addEventListener("mouseleave",closeQSoon);
  a.addEventListener("focus",()=>showQ(a)); a.addEventListener("blur",closeQSoon);
});
/* Q marks are links: a click closes the preview and jumps to the list */
document.querySelectorAll("a.fn").forEach(a=>a.addEventListener("click",hideQ));
/* "large language model" is not a link: a click or tap keeps its box open, like the dotted terms;
   clicking it again, clicking elsewhere or Escape closes it */
document.querySelectorAll(".qref").forEach(a=>a.addEventListener("click",e=>{
  e.preventDefault();
  if(qPinned && qEl===a){ hideQ(); return; }
  clearTimeout(qOpenT); clearTimeout(qCloseT);
  showQ(a); qPinned = (qEl===a);
}));
document.addEventListener("click",e=>{
  if(qPinned && e.target.closest && !e.target.closest(".qpop, .qref")) hideQ();
}, true);
addEventListener("scroll",()=>{ if(!qPinned) hideQ(); },{passive:true});
document.addEventListener("keydown",e=>{ if(e.key==="Escape") hideQ(); });
document.querySelectorAll(".vref, .cref").forEach(el=>el.addEventListener("mouseenter",hideQ));

/* ---------- in-page jumps: a small "back" link at the destination ---------- */
(function(){
  let back=null, origin=null;
  const clear=()=>{ if(back){ back.remove(); back=null; } };
  document.addEventListener("click",e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a || a.classList.contains("backlink")) return;
    const id=decodeURIComponent(a.getAttribute("href").slice(1));
    const t=id && document.getElementById(id);
    if(!t) return;                                      /* href="#" (video tags) and dead anchors */
    clear();
    origin={y:scrollY, el:a.closest("#article") ? a : null};
    back=document.createElement("a");
    back.href="#"; back.className="backlink"; back.textContent="↩ back";
    back.title="Back to where you clicked the link";
    back.addEventListener("click",ev=>{
      ev.preventDefault();
      const o=origin; clear();
      history.replaceState(null,"",location.pathname+location.search);   /* drop the #target highlight */
      scrollTo({top:o.y});
      if(o.el){ o.el.classList.remove("backflash"); void o.el.offsetWidth; o.el.classList.add("backflash"); setTimeout(()=>o.el.classList.remove("backflash"),1700); }
    });
    if(/^H[1-6]$/.test(t.tagName)) t.append(back); else t.prepend(back);
  });
})();

/* Credit line inside every diagram that shows the game's art. Without the art files stand-ins are drawn, which need none. */
window.artCredit=(host,what)=>{ if(!window.HERO_ART) return; const p=document.createElement("div"); p.className="vcredit"; p.textContent=what+" from Handmade Hero: © Molly Rocket, Inc."; host.append(p); };
