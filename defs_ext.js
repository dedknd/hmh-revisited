/* Hand-written hover notes for names that come from the compiler, the C library
   or Windows, so there is no project source to show. */
(function(){
  const D = window.DEFS = window.DEFS || {};
  const add = (kind, name, doc) => { if(!D[name]) D[name] = {kind, versions:[{day:0, doc}]}; };
  const I = (n, d) => add("intrinsic", n, d);
  const A = (n, d) => add("Windows API", n, d);
  const C = (n, d) => add("C library", n, d);

  I("_mm_setzero_ps", "<p>All four float lanes set to zero.</p>");
  I("_mm_set1_epi32", "<p>Copy one 32-bit integer into all four lanes.</p>");
  I("_mm_set1_epi8", "<p>Copy one byte into all sixteen byte positions.</p>");
  I("_mm_castsi128_ps", "<p>Treat integer bits as four floats. No instruction is emitted.</p>");
  I("_mm_movemask_ps", "<p>Collect the top (sign) bit of each float lane into a 4-bit integer. After a comparison, this says which lanes passed.</p>");
  I("_mm_srli_si128", "<p>Shift the whole register right by n <b>bytes</b>, filling with zeros.</p>");
  I("_mm_load_si128", "<p>Load 16 bytes into an integer register. The address must be a multiple of 16, or the program crashes.</p>");
  I("_mm_store_si128", "<p>Store 16 bytes from an integer register. The address must be a multiple of 16, or the program crashes.</p>");
  I("_mm_maskmoveu_si128", "<p>Store only the bytes whose mask byte has its top bit set. It looks like the perfect masked store, but it is a <i>non-temporal</i> store that goes around the cache, which makes it slow for this use.</p>");
  I("_mm_extract_ps", "<p>Copy one float lane out (SSE4.1). It returns the float’s <b>bits</b> as an <code>int</code>, so C code has to reinterpret them to get a float back.</p>");
  I("_mm_cvtss_f32", "<p>Read lane 0 as an ordinary <code>float</code>. Usually costs nothing: lane 0 of the register already is a float register.</p>");
  I("_mm_blendv_ps", "<p>Pick each lane from <code>a</code> or <code>b</code> by the top bit of the mask lane (SSE4.1). One instruction for what SSE2 code does with AND, ANDNOT and OR.</p>");
  I("_mm_mullo_epi32", "<p>Multiply four 32-bit integers and keep the low 32 bits of each product (SSE4.1). SSE2 has no single instruction for this.</p>");
  I("_mm_rsqrt_ps", "<p>A fast <b>approximate</b> 1 / √x in every lane, good to about 12 bits.</p>");
  I("_mm_cvtsi128_si32", "<p>Copy lane 0 of an integer register into an ordinary <code>int</code>. The name reads “convert si128 to si32”, but nothing is converted: the low 32 bits are copied as they are.</p>");
  I("_mm_add_epi32", "<p>Add four 32-bit integers, lane by lane (SSE2).</p>");
  I("_mm_shuffle_ps", "<p>Build a register from two lanes of <code>a</code> (result lanes 0 and 1) and two lanes of <code>b</code> (result lanes 2 and 3), each chosen by number (SSE).</p>");
  I("_mm_getcsr", "<p>Read the SSE control and status register, MXCSR, into an ordinary integer. Each thread has its own.</p>");
  I("_mm_setcsr", "<p>Write the SSE control and status register, MXCSR: the rounding mode, which exceptions are masked, and the flush-to-zero and denormals-are-zero bits. It changes only the thread that runs it.</p>");
  I("_mm_floor_ps", "<p>Round all four lanes down to whole numbers (SSE4.1).</p>");
  I("_mm_extract_epi32", "<p>Copy one 32-bit lane, chosen by number, out of a register into an ordinary integer (SSE4.1).</p>");
  I("_mm_set_epi64x", "<p>Build a register from two 64-bit integers. The argument written first goes into the <b>upper</b> half (SSE2).</p>");
  I("_mm_aesdec_si128", "<p>One round of AES decryption on 16 bytes: move the bytes around, replace each through a table, mix the columns, XOR in the key. It belongs to the AES instruction set, which a processor reports separately from SSE. Here it only serves to scramble the bits for a hash.</p>");
  I("_mm_floor_ss", "<p>Round lane 0 of <code>b</code> down to a whole number; lanes 1–3 come from <code>a</code> (SSE4.1).</p>");
  I("_mm_sfence", "<p>Store fence: every store before it becomes visible to other cores before any store after it. Needed after non-temporal stores, which skip the normal ordering.</p>");
  I("_mm_set_ss", "<p>Put one float into lane 0 and set the other three lanes to zero.</p>");
  I("_mm_sqrt_ss", "<p>Square root of lane 0 only. The other three lanes are copied from the input.</p>");
  I("_mm_cvtss_si32", "<p>Convert the float in lane 0 to a 32-bit integer, rounded by the current rounding mode.</p>");
  I("_mm_pause", "<p>A hint to the CPU that this is a spin-wait loop. It saves power and leaves more of the core to the other hardware thread.</p>");
  I("_mm256_and_ps", "<p>AVX: bitwise AND across eight float lanes.</p>");
  I("_mm256_or_ps", "<p>AVX: bitwise OR across eight float lanes.</p>");
  I("_mm256_andnot_ps", "<p>AVX: (NOT a) AND b across eight float lanes.</p>");
  I("_mm256_andnot_si256", "<p>AVX2: (NOT a) AND b on a 256-bit integer register.</p>");
  I("_mm256_castsi256_ps", "<p>AVX: treat integer bits as eight floats. No instruction is emitted.</p>");
  I("__rdtsc", "<p>Read the CPU’s time-stamp counter. The episodes use differences of it as a cycle count.</p>");
  I("__readgsqword", "<p>MSVC: read 8 bytes relative to the GS segment, which on 64-bit Windows points at the current thread’s information block.</p>");
  I("_rotr", "<p>Rotate the bits of an integer right: what falls off one end comes back at the other.</p>");
  I("_ReadBarrier", "<p>MSVC: stop the <i>compiler</i> from moving reads across this point. It emits no CPU instruction. Deprecated by Microsoft.</p>");
  I("_WriteBarrier", "<p>MSVC: stop the <i>compiler</i> from moving writes across this point. It emits no CPU instruction. Deprecated by Microsoft.</p>");
  I("_InterlockedCompareExchange", "<p>Atomically: if the value equals <i>comparand</i>, replace it. Returns the value that was there before.</p>");
  I("_InterlockedExchangeAdd64", "<p>Atomically add to a 64-bit value and return the value from before the addition.</p>");
  I("__sync_val_compare_and_swap", "<p>GCC/Clang form of compare-and-swap. Returns the previous value.</p>");
  I("__sync_fetch_and_add", "<p>GCC/Clang atomic add. Returns the previous value.</p>");

  A("InterlockedIncrement", "<p>Atomically add one and return the new value. No other thread can slip in between the read and the write.</p>");
  A("InterlockedCompareExchange", "<p>Atomically: if the value equals <i>comparand</i>, replace it. Returns the value that was there before, so you can tell whether you won.</p>");
  A("CreateThread", "<p>Start a new thread running the given function, with a chosen stack size.</p>");
  A("CreateSemaphoreEx", "<p>Create a counting semaphore. Threads wait on it while the count is zero.</p>");
  A("ReleaseSemaphore", "<p>Raise a semaphore’s count, waking waiting threads.</p>");
  A("WaitForSingleObjectEx", "<p>Sleep until the object (here a semaphore) is signalled or a timeout passes.</p>");
  A("CloseHandle", "<p>Release a handle to a kernel object.</p>");
  A("GetCurrentThreadId", "<p>The numeric id of the calling thread.</p>");
  A("VirtualAlloc", "<p>Reserve and commit pages of memory straight from the operating system.</p>");
  A("VirtualProtect", "<p>Change what may be done with a range of pages. With no access allowed, touching them crashes at once, which catches overruns.</p>");
  A("OutputDebugStringA", "<p>Send a text string to the debugger’s output window.</p>");

  C("malloc", "<p>The C library’s general-purpose heap allocation.</p>");
  C("memset", "<p>Fill a block of memory with one byte value.</p>");
  C("wsprintf", "<p>Format text into a buffer (a Windows variant of sprintf).</p>");
  C("static_assert", "<p>A check made at compile time. The build fails if it is false.</p>");

  const P = (n, d) => add("platform function pointer", n, d);
  P("AddEntry", "<p>Field of the platform API: hands a job to a work queue. On Windows it points at <code>Win32AddEntry</code>.</p>");
  P("CompleteAllWork", "<p>Field of the platform API: the calling thread helps with the queue until every job is done. On Windows it points at <code>Win32CompleteAllWork</code>.</p>");
  P("platform_complete_all_work", "<p>The function type behind <code>CompleteAllWork</code>.</p>");
  P("AllocateMemory", "<p>Field of the platform API: asks the operating system layer for a memory block.</p>");
  P("DeallocateMemory", "<p>Field of the platform API: returns a memory block.</p>");
  P("ReadDataFromFile", "<p>Field of the platform API: reads a range of bytes from an open file.</p>");

  /* a compiler flag, not a definition in the source: build.bat sets it */
window.DEFS["HANDMADE_INTERNAL"] = {kind:"compiler flag", versions:[{day:0, doc:"<p>Not defined in the game's source. <code>build.bat</code> passes it to the compiler as <code>-DHANDMADE_INTERNAL=1</code> or <code>=0</code>. A note at the top of <code>handmade_platform.h</code> gives the meaning: 0 builds for public release, 1 builds for the developer only.</p><p>The build script switches it back and forth during the series. In the day 599 <code>build.bat</code> it is 0, from day 595 on.</p>"}]};
window.DEFS["Win32LoadRenderer"] = {kind:"function", versions:[{day:599, file:"win32_handmade_opengl.cpp", start:425, text:"WIN32_LOAD_RENDERER_ENTRY()\n{\n    platform_renderer *Result = (platform_renderer *)Win32InitOpenGL(WindowDC, Limits);\n    \n    return(Result);\n}", parts:[{file:"win32_handmade_renderer.h", start:9, text:"#define WIN32_LOAD_RENDERER(name) platform_renderer *name(HDC WindowDC, platform_renderer_limits *Limits)\ntypedef WIN32_LOAD_RENDERER(win32_load_renderer);\n#define WIN32_LOAD_RENDERER_ENTRY() WIN32_LOAD_RENDERER(Win32LoadRenderer)"},{file:"win32_handmade_opengl.cpp", start:425, text:"WIN32_LOAD_RENDERER_ENTRY()\n{\n    platform_renderer *Result = (platform_renderer *)Win32InitOpenGL(WindowDC, Limits);\n    \n    return(Result);\n}"}]}]};
})();
