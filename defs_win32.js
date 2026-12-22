/* Hover notes for the Windows and C runtime names on the Memory, Threads, GPU and Platform pages (not source code).
   Checked against Microsoft Learn; the wording is our own. */
(function(){
  const D = window.DEFS = window.DEFS || {};
  const LEARN = "https://learn.microsoft.com/en-us/";
  const API = LEARN+"windows/win32/api/memoryapi/nf-memoryapi-", CRT = LEARN+"cpp/c-runtime-library/reference/";
  const PROT = LEARN+"windows/win32/memory/memory-protection-constants", TYPES = LEARN+"windows/win32/winprog/windows-data-types";
  const W = (name, kind, url, html) => { D[name] = {kind, prose:true, versions:[{day:0,
    doc: html + `<p><a class="iguide" href="${url}" target="_blank" rel="noopener">Microsoft Learn ↗</a></p>`}]}; };
  const sig = s => `<p><code>${s}</code></p>`;

  W("VirtualAlloc", "Windows function", API+"virtualalloc",
    sig("LPVOID VirtualAlloc(LPVOID address, SIZE_T size, DWORD type, DWORD protect)") +
    `<p>Asks Windows for whole <b>pages</b> of address space. <code>type</code> says whether to <i>reserve</i> the range, <i>commit</i> memory to it, or both. The memory starts out as <b>zero</b>.</p>
     <p>With <code>address</code> 0 Windows chooses the place. Sizes and addresses are rounded to pages, and new reservations to a coarser unit (typically 4 KB and 64 KB; <code>GetSystemInfo</code> reports both). Returns the start of the region, or 0 on failure, with the reason in <code>GetLastError</code>.</p>`);
  W("VirtualFree", "Windows function", API+"virtualfree",
    sig("BOOL VirtualFree(LPVOID address, SIZE_T size, DWORD type)") +
    `<p>Gives pages back. With <code>MEM_RELEASE</code> the whole reservation goes: <code>address</code> must be what <code>VirtualAlloc</code> returned and <code>size</code> must be 0. With <code>MEM_DECOMMIT</code> the memory is returned but the addresses stay reserved.</p>`);
  W("VirtualProtect", "Windows function", API+"virtualprotect",
    sig("BOOL VirtualProtect(LPVOID address, SIZE_T size, DWORD protect, PDWORD oldProtect)") +
    `<p>Changes what may be done with pages that are already committed. It works on whole pages, all from one reservation. <code>oldProtect</code> receives the previous setting and must point somewhere valid.</p>`);
  W("MEM_RESERVE", "Windows constant", API+"virtualalloc",
    `<p>Set aside a range of addresses without any memory behind it yet. Nothing else will be placed there, and parts can be committed later.</p>`);
  W("MEM_COMMIT", "Windows constant", API+"virtualalloc",
    `<p>Make reserved pages usable. The size counts against the system’s memory and paging file at once; physical pages are only assigned when first touched, and read as zero. Usually combined: <code>MEM_RESERVE|MEM_COMMIT</code>.</p>`);
  W("MEM_RELEASE", "Windows constant", API+"virtualfree",
    `<p>For <code>VirtualFree</code>: free the entire reservation.</p>`);
  W("MEM_DECOMMIT", "Windows constant", API+"virtualfree",
    `<p>For <code>VirtualFree</code>: take the memory away from some pages and leave their addresses reserved.</p>`);
  W("PAGE_READWRITE", "page protection", PROT,
    `<p>The pages may be read and written.</p>`);
  W("PAGE_NOACCESS", "page protection", PROT,
    `<p>Any read, write or execution of the pages is an <b>access violation</b>. One such page next to a block is a guard: running past the end crashes on the spot.</p>`);
  W("BOOL", "Windows type", TYPES, `<p>An <code>int</code> used as a yes or no: zero means no.</p>`);
  D["__m128"] = D["__m128"] || {kind:"SSE type", prose:true, versions:[{day:0, doc:`<p>One 128-bit SSE register, read as four 32-bit floats. See the SIMD page.</p>`}]};
  W("LPVOID", "Windows type", TYPES, `<p>A pointer to anything: <code>void *</code>.</p>`);
  W("DWORD", "Windows type", TYPES, `<p>An unsigned 32-bit integer.</p>`);
  W("SIZE_T", "Windows type", TYPES, `<p>An unsigned integer as wide as a pointer, for sizes.</p>`);
  W("malloc", "C runtime function", CRT+"malloc",
    sig("void *malloc(size_t size)") +
    `<p>Allocates at least <code>size</code> bytes from the C heap, or returns 0 if it cannot. The block is not cleared. The heap keeps bookkeeping of its own alongside; with Microsoft’s compiler on 64-bit the result is aligned to 16 bytes.</p>`);
  W("free", "C runtime function", CRT+"free",
    sig("void free(void *block)") +
    `<p>Returns one block obtained from <code>malloc</code>, <code>calloc</code> or <code>realloc</code>. Passing 0 does nothing; passing any other pointer can damage later allocations. The memory goes back to the heap, not necessarily to the operating system.</p>`);
  const alloca = sig("void *_alloca(size_t size)") +
    `<p>Allocates on the <b>stack</b>. It is freed when the <i>function</i> returns, not at the end of the enclosing braces, so calling it in a loop keeps adding up. Running out of stack raises an exception. Microsoft marks it deprecated in favor of <code>_malloca</code>.</p>`;
  W("alloca", "C runtime function", CRT+"alloca", alloca);
  W("_alloca", "C runtime function", CRT+"alloca", alloca);
  /* Threads page */
  const WINNT = LEARN+"windows/win32/api/winnt/nf-winnt-", SYNC = LEARN+"windows/win32/api/synchapi/nf-synchapi-";
  const PT = LEARN+"windows/win32/api/processthreadsapi/nf-processthreadsapi-", INTR = LEARN+"cpp/intrinsics/";
  const GCC_SYNC = "https://gcc.gnu.org/onlinedocs/gcc/_005f_005fsync-Builtins.html";
  W("InterlockedIncrement", "Windows function", WINNT+"interlockedincrement",
    sig("LONG InterlockedIncrement(LONG volatile *Addend)") +
    `<p>Adds one to <code>*Addend</code> as a single step that no other core can split: the read, the add and the write happen together. Returns the value <b>after</b> the increment, which is why the code subtracts 1 to get the index it claimed.</p>
     <p>It acts as a <b>full memory barrier</b>: no read or write is moved across it, by the compiler or by the processor. The variable must be <b>aligned to 4 bytes</b>; otherwise the result is unpredictable on multiprocessor x86 and on other processors. It is atomic only with respect to the other <code>Interlocked</code> functions. The 64-bit version is <code>InterlockedIncrement64</code>.</p>`);
  W("InterlockedCompareExchange", "Windows function", WINNT+"interlockedcompareexchange",
    sig("LONG InterlockedCompareExchange(LONG volatile *Destination, LONG Exchange, LONG Comparand)") +
    `<p>As one indivisible step: if <code>*Destination</code> still equals <code>Comparand</code>, store <code>Exchange</code> there; otherwise change nothing. Returns what <code>*Destination</code> held <b>before</b>. If that equals <code>Comparand</code>, the swap happened and this thread won; if not, another thread got there first and the caller tries again.</p>
     <p>Like the other <code>Interlocked</code> functions it is a <b>full memory barrier</b> and needs a value <b>aligned to 4 bytes</b>. Note the argument order: the new value comes before the expected one. There are 64-bit and pointer versions (<code>InterlockedCompareExchange64</code>, <code>InterlockedCompareExchangePointer</code>).</p>`);
  W("CreateThread", "Windows function", PT+"createthread",
    sig("HANDLE CreateThread(LPSECURITY_ATTRIBUTES attributes, SIZE_T stackSize, LPTHREAD_START_ROUTINE start, LPVOID parameter, DWORD flags, LPDWORD threadId)") +
    `<p>Starts a new thread that runs <code>start(parameter)</code>. It may begin running before <code>CreateThread</code> even returns. <code>stackSize</code> is rounded to whole pages; 0 means the program’s default, normally <b>1 MB</b>. With <code>flags</code> 0 it runs at once, with <code>CREATE_SUSPENDED</code> it waits for <code>ResumeThread</code>. <code>threadId</code>, if given, receives the new thread’s id.</p>
     <p>Returns a handle, or 0 on failure (reason in <code>GetLastError</code>). The handle should be closed with <code>CloseHandle</code> when no longer needed; closing it does not stop the thread. The thread function’s return value becomes the thread’s exit code.</p>
     <p>Microsoft says threads that call the C runtime should be started with <code>_beginthreadex</code> instead, because some runtime functions need per-thread setup that <code>CreateThread</code> does not do.</p>`);
  W("CreateSemaphoreEx", "Windows function", SYNC+"createsemaphoreexw",
    sig("HANDLE CreateSemaphoreEx(LPSECURITY_ATTRIBUTES attributes, LONG initialCount, LONG maximumCount, LPCTSTR name, DWORD flags, DWORD desiredAccess)") +
    `<p>Makes a <b>semaphore</b>: a counter kept by the operating system. While the count is above zero it is “signalled” and a waiting thread may pass, taking one from the count. At zero, threads that wait are put to sleep. The count can never go below 0 or above <code>maximumCount</code>.</p>
     <p><code>initialCount</code> must be between 0 and the maximum; the maximum must be at least 1. <code>name</code> 0 makes a private semaphore; <code>flags</code> must be 0. Returns a handle, or 0 on failure.</p>`);
  W("ReleaseSemaphore", "Windows function", SYNC+"releasesemaphore",
    sig("BOOL ReleaseSemaphore(HANDLE semaphore, LONG releaseCount, LPLONG previousCount)") +
    `<p>Adds <code>releaseCount</code> (at least 1) to the semaphore’s count, so that many sleeping threads may wake. If that would go over the maximum, the count is left alone and the call returns FALSE. <code>previousCount</code>, if given, receives the count before the change. The count cannot be lowered with this call; only waits lower it.</p>`);
  W("WaitForSingleObjectEx", "Windows function", SYNC+"waitforsingleobjectex",
    sig("DWORD WaitForSingleObjectEx(HANDLE handle, DWORD milliseconds, BOOL alertable)") +
    `<p>Puts the calling thread to sleep until the object is signalled or the time runs out. Waiting on a <b>semaphore</b> that is signalled lowers its count by one as the wait ends, so each release lets exactly one waiter through.</p>
     <p><code>milliseconds</code> <code>INFINITE</code> waits for as long as it takes; 0 only checks and returns at once. With <code>alertable</code> FALSE, queued I/O completion callbacks and APCs do not end the wait. Returns <code>WAIT_OBJECT_0</code> when signalled, <code>WAIT_TIMEOUT</code> when the time ran out, or <code>WAIT_FAILED</code> with the reason in <code>GetLastError</code>.</p>`);
  W("INFINITE", "Windows constant", SYNC+"waitforsingleobjectex",
    `<p>A timeout meaning “no limit” (0xFFFFFFFF): the wait ends only when the object is signalled.</p>`);
  W("GetCurrentThreadId", "Windows function", PT+"getcurrentthreadid",
    sig("DWORD GetCurrentThreadId(void)") +
    `<p>Returns the calling thread’s id. No other thread on the system has the same id while this one is running; after it ends, the number can be reused.</p>`);
  W("OutputDebugStringA", "Windows function", LEARN+"windows/win32/api/debugapi/nf-debugapi-outputdebugstringa",
    sig("void OutputDebugStringA(LPCSTR text)") +
    `<p>Sends a zero-terminated string to the debugger, which shows it in its output window. With no debugger attached it normally does nothing visible.</p>`);
  W("wsprintf", "Windows function", LEARN+"windows/win32/api/winuser/nf-winuser-wsprintfa",
    sig("int wsprintfA(LPSTR buffer, LPCSTR format, ...)") +
    `<p>Formats text into <code>buffer</code>, like <code>sprintf</code>, and returns the number of characters written, not counting the closing zero. It writes at most <b>1024 bytes</b> but is not told the buffer’s real size, so a smaller buffer can overflow. Microsoft’s page says not to use it and recommends the <code>StringCbPrintf</code> family.</p>`);
  W("_InterlockedExchangeAdd64", "MSVC intrinsic", INTR+"interlockedexchangeadd-intrinsic-functions",
    sig("__int64 _InterlockedExchangeAdd64(__int64 volatile *Addend, __int64 Value)") +
    `<p>Adds <code>Value</code> to the 64-bit number at <code>*Addend</code> as one indivisible step, and returns the number that was there <b>before</b> the add. The compiler emits it directly as a locked add instruction (<code>lock xadd</code> on x86 and x64) rather than calling a function.</p>
     <p>On x86 and x64 it is a <b>full memory barrier</b>. Only the ARM variants with an <code>_nf</code> ("no fence") suffix leave the barrier out, and ARM also has <code>_acq</code> and <code>_rel</code> variants. The Win32 wrapper <code>InterlockedExchangeAdd64</code> asks for the value to be <b>aligned to 8 bytes</b>. There are 8-, 16- and 32-bit versions without the <code>64</code>.</p>`);
  W("_InterlockedCompareExchange", "MSVC intrinsic", INTR+"interlockedcompareexchange-intrinsic-functions",
    sig("long _InterlockedCompareExchange(long volatile *Destination, long Exchange, long Comparand)") +
    `<p>The compiler intrinsic behind <code>InterlockedCompareExchange</code>. As one indivisible step: if <code>*Destination</code> equals <code>Comparand</code>, store <code>Exchange</code> there, otherwise leave it alone. Returns the value <code>*Destination</code> held <b>before</b>. The caller compares that to <code>Comparand</code> to learn whether its swap happened.</p>
     <p>The new value comes <b>before</b> the expected one, the opposite of the GCC/Clang <code>__sync_val_compare_and_swap</code>. On x86 and x64 it is a <b>full memory barrier</b> (<code>lock cmpxchg</code>). Only the ARM <code>_nf</code> variants have no fence. There are 8-, 16- and 64-bit and pointer versions.</p>`);
  W("__sync_val_compare_and_swap", "GCC/Clang built-in", GCC_SYNC,
    sig("type __sync_val_compare_and_swap(type *ptr, type oldval, type newval)") +
    `<p>GCC and Clang's compare-and-swap. If <code>*ptr</code> equals <code>oldval</code>, write <code>newval</code>, as one indivisible step. Returns what <code>*ptr</code> held <b>before</b>. The expected value comes <b>before</b> the new one, the opposite of MSVC's <code>_InterlockedCompareExchange</code>, so the two branches of the game's wrapper pass their arguments in different orders.</p>
     <p>GCC treats it as a <b>full barrier</b>. GCC's manual calls the <code>__sync</code> family legacy and recommends the newer <code>__atomic</code> built-ins for new code.</p>`);
  W("__sync_fetch_and_add", "GCC/Clang built-in", GCC_SYNC,
    sig("type __sync_fetch_and_add(type *ptr, type value)") +
    `<p>GCC and Clang's atomic add: adds <code>value</code> to <code>*ptr</code> as one indivisible step and returns the value from <b>before</b> the add, like MSVC's <code>_InterlockedExchangeAdd64</code>. It works for 1-, 2-, 4- and 8-byte integers.</p>
     <p>GCC treats it as a <b>full barrier</b>. GCC's manual calls the <code>__sync</code> family legacy and recommends the <code>__atomic</code> built-ins instead.</p>`);
  W("_WriteBarrier", "MSVC intrinsic", INTR+"writebarrier",
    sig("void _WriteBarrier(void)") +
    `<p>Stops the <b>compiler</b> from removing or moving memory writes across this point. It emits no instruction, so the processor is not affected. On x64 that is enough, because the processor already makes ordinary writes visible to other cores in order.</p>
     <p>Microsoft marks it <b>deprecated</b>: for communication between threads it recommends <code>atomic_thread_fence</code> or <code>std::atomic&lt;T&gt;</code>. x86 and x64 only.</p>`);
  W("_ReadBarrier", "MSVC intrinsic", INTR+"readbarrier",
    sig("void _ReadBarrier(void)") +
    `<p>Stops the <b>compiler</b> from removing or moving memory reads across this point. It emits no instruction.</p>
     <p>Microsoft marks it <b>deprecated</b>: for communication between threads it recommends <code>atomic_thread_fence</code> or <code>std::atomic&lt;T&gt;</code>. x86 and x64 only.</p>`);
  W("__readgsqword", "MSVC intrinsic", INTR+"readgsbyte-readgsdword-readgsqword-readgsword",
    sig("unsigned __int64 __readgsqword(unsigned long offset)") +
    `<p>Reads 8 bytes at <code>offset</code> from the start of the GS segment. On 64-bit Windows, GS points at the current thread’s information block, so each thread reads its own data. x64 only, and only as an intrinsic.</p>`);
  W("HANDLE", "Windows type", TYPES, `<p>An opaque reference to an operating system object, such as a thread or a semaphore.</p>`);
  W("LONG", "Windows type", TYPES, `<p>A signed 32-bit integer.</p>`);
  W("WINAPI", "Windows macro", TYPES, `<p>The calling convention Windows uses for its functions (<code>__stdcall</code> on 32-bit x86; on x64 there is only one convention). A thread function given to <code>CreateThread</code> must use it.</p>`);

  /* GPU page: pixel formats and OpenGL contexts on Windows (wingdi.h) */
  const GDI = LEARN+"windows/win32/api/wingdi/";
  W("PIXELFORMATDESCRIPTOR", "Windows structure", GDI+"ns-wingdi-pixelformatdescriptor",
    `<p>Describes the pixels of a drawing surface: how many bits of colour, alpha, depth and stencil, and flags such as <code>PFD_SUPPORT_OPENGL</code>, <code>PFD_DRAW_TO_WINDOW</code> and <code>PFD_DOUBLEBUFFER</code>. <code>nSize</code> must be <code>sizeof(PIXELFORMATDESCRIPTOR)</code> and <code>nVersion</code> must be 1.</p>
     <p>A program fills one in to say what it wants and passes it to <code>ChoosePixelFormat</code>; <code>DescribePixelFormat</code> fills one in to say what a format really is. For RGBA formats, the documentation says <code>cColorBits</code> counts the colour bits <i>without</i> the alpha bits. Some members, such as <code>iLayerType</code>, are no longer used.</p>`);
  W("ChoosePixelFormat", "Windows function", GDI+"nf-wingdi-choosepixelformat",
    sig("int ChoosePixelFormat(HDC hdc, const PIXELFORMATDESCRIPTOR *ppfd)") +
    `<p>Finds the pixel format of a device context that best matches the request, and returns its number (counting from 1), or 0 on failure. Many members of the request are ignored when matching.</p>
     <p>The closest match may be worse than what was asked for, so the caller has to check the result, for example with <code>DescribePixelFormat</code>.</p>`);
  W("DescribePixelFormat", "Windows function", GDI+"nf-wingdi-describepixelformat",
    sig("int DescribePixelFormat(HDC hdc, int iPixelFormat, UINT nBytes, LPPIXELFORMATDESCRIPTOR ppfd)") +
    `<p>Fills in a <code>PIXELFORMATDESCRIPTOR</code> with the real properties of pixel format number <code>iPixelFormat</code>. Returns the highest format number the device context has, or 0 on failure.</p>`);
  W("SetPixelFormat", "Windows function", GDI+"nf-wingdi-setpixelformat",
    sig("BOOL SetPixelFormat(HDC hdc, int format, const PIXELFORMATDESCRIPTOR *ppfd)") +
    `<p>Gives the device context, and with it the window, pixel format number <code>format</code>. It must happen before <code>wglCreateContext</code>. A window’s pixel format can be set <b>only once</b>; after that it cannot be changed. The descriptor passed in does not affect what the function does.</p>`);
  W("wglCreateContext", "Windows function", GDI+"nf-wingdi-wglcreatecontext",
    sig("HGLRC wglCreateContext(HDC hdc)") +
    `<p>Creates an OpenGL <b>rendering context</b> for a device context whose pixel format is already set. A rendering context holds OpenGL’s state; it is not the same thing as the device context. Returns 0 on failure. Nothing can be drawn with it until <code>wglMakeCurrent</code> selects it.</p>`);
  W("wglMakeCurrent", "Windows function", GDI+"nf-wingdi-wglmakecurrent",
    sig("BOOL wglMakeCurrent(HDC hdc, HGLRC hglrc)") +
    `<p>Makes <code>hglrc</code> the rendering context of the <b>calling thread</b>, drawing into <code>hdc</code>. Without a current context, a thread’s OpenGL calls are ignored. Each thread has at most one current context, and a context can be current in only one thread at a time, so drawing from several threads needs a context for each. With <code>hglrc</code> 0, the thread’s context stops being current.</p>`);

  const PFD = GDI+"ns-wingdi-pixelformatdescriptor";
  /* a field of a Windows structure: its own box, under the name "STRUCT.field" */
  const F = (owner, name, url, html) => { D[owner+"."+name] = {kind:"field of "+owner, label:name, prose:true, versions:[{day:0,
    doc: html + `<p><a class="iguide" href="${url}" target="_blank" rel="noopener">Microsoft Learn ↗</a></p>`}]}; };
  F("PIXELFORMATDESCRIPTOR", "nSize", PFD, `<p><code>WORD</code>. The size of the structure; it should be set to <code>sizeof(PIXELFORMATDESCRIPTOR)</code>.</p>`);
  F("PIXELFORMATDESCRIPTOR", "nVersion", PFD, `<p><code>WORD</code>. The version of the structure; it should be set to 1.</p>`);
  F("PIXELFORMATDESCRIPTOR", "dwFlags", PFD, `<p><code>DWORD</code>. Bit flags for the properties of the pixel buffer, combined with <code>|</code>, for example <code>PFD_SUPPORT_OPENGL</code>, <code>PFD_DRAW_TO_WINDOW</code> and <code>PFD_DOUBLEBUFFER</code>.</p>`);
  F("PIXELFORMATDESCRIPTOR", "iPixelType", PFD, `<p><code>BYTE</code>. The kind of pixel data: <code>PFD_TYPE_RGBA</code> (red, green, blue and alpha) or <code>PFD_TYPE_COLORINDEX</code> (an index into a palette).</p>`);
  F("PIXELFORMATDESCRIPTOR", "cColorBits", PFD, `<p><code>BYTE</code>. The number of colour bits in each colour buffer. For RGBA pixels, the documentation says this <b>excludes</b> the alpha bits.</p>`);
  F("PIXELFORMATDESCRIPTOR", "cAlphaBits", PFD, `<p><code>BYTE</code>. The number of alpha bits in each RGBA colour buffer.</p>`);
  F("PIXELFORMATDESCRIPTOR", "iLayerType", PFD, `<p><code>BYTE</code>. Ignored: the documentation says earlier OpenGL implementations used it and current ones do not.</p>`);
  W("PFD_TYPE_RGBA", "Windows constant", PFD, `<p>A value for <code>iPixelType</code>: each pixel has red, green, blue and alpha, in that order. Its value is 0.</p>`);
  W("PFD_SUPPORT_OPENGL", "Windows constant", PFD, `<p>A flag for <code>dwFlags</code> (<code>0x00000020</code>): the buffer supports OpenGL drawing.</p>`);
  W("PFD_DRAW_TO_WINDOW", "Windows constant", PFD, `<p>A flag for <code>dwFlags</code> (<code>0x00000004</code>): the buffer can draw to a window or device surface.</p>`);
  W("PFD_DOUBLEBUFFER", "Windows constant", PFD, `<p>A flag for <code>dwFlags</code> (<code>0x00000001</code>): the buffer is double-buffered, so drawing goes to a back buffer that <code>SwapBuffers</code> shows. In the generic (software) implementation it cannot be combined with <code>PFD_SUPPORT_GDI</code>.</p>`);
  W("PFD_MAIN_PLANE", "Windows constant", PFD, `<p>A value for <code>iLayerType</code> meaning the main layer; Microsoft's own examples set it. The <code>PIXELFORMATDESCRIPTOR</code> page says <code>iLayerType</code> is no longer used.</p>`);
  W("HWND", "Windows type", TYPES, `<p>A handle to a window.</p>`);
  W("HDC", "Windows type", TYPES, `<p>A handle to a <b>device context</b> (DC): what Windows draws through for one window or device. OpenGL is attached to a window through its DC.</p>`);
  W("HGLRC", "Windows type", GDI+"nf-wingdi-wglcreatecontext", `<p>A handle to an OpenGL <b>rendering context</b>, as returned by <code>wglCreateContext</code>. It is not the same thing as a device context (<code>HDC</code>).</p>`);
  W("GetDC", "Windows function", LEARN+"windows/win32/api/winuser/nf-winuser-getdc",
    sig("HDC GetDC(HWND hWnd)") +
    `<p>Returns the device context for the client area of a window (the whole screen if <code>hWnd</code> is 0), or 0 on failure. A DC handle can be used by only one thread at a time.</p>
     <p>A common DC must be given back with <code>ReleaseDC</code>, from the same thread; class and private DCs need not be.</p>`);
  W("ReleaseDC", "Windows function", LEARN+"windows/win32/api/winuser/nf-winuser-releasedc",
    sig("int ReleaseDC(HWND hWnd, HDC hDC)") +
    `<p>Gives back a device context obtained with <code>GetDC</code>. Returns 1 if it was released, 0 if not. It must be called from the thread that called <code>GetDC</code>.</p>`);
  W("SwapBuffers", "Windows function", GDI+"nf-wingdi-swapbuffers",
    sig("BOOL SwapBuffers(HDC hdc)") +
    `<p>If the window's pixel format has a back buffer, exchanges the front and back buffers, so what was drawn becomes visible. Without a back buffer it does nothing. Programs drawing to the same window from other threads should flush their drawing first.</p>`);
  W("wglGetProcAddress", "Windows function", GDI+"nf-wingdi-wglgetprocaddress",
    sig("PROC wglGetProcAddress(LPCSTR name)") +
    `<p>Returns the address of an OpenGL extension function by its exact name, or 0 if there is none or <b>no rendering context is current</b>. Extension functions are not exported by the OpenGL library, so this is the way to reach them.</p>
     <p>The addresses belong to a pixel format: a program should use the ones obtained for the rendering context it calls them with.</p>`);
  const CPP = LEARN+"cpp/cpp/";
  W("__declspec", "MSVC keyword", CPP+"declspec", `<p>Microsoft's syntax for attaching a Microsoft-specific storage-class attribute to a declaration, written <code>__declspec(attribute)</code>, for example <code>dllexport</code>.</p>`);
  W("dllexport", "MSVC attribute", CPP+"dllexport-dllimport", `<p>Used as <code>__declspec(dllexport)</code>: the function, data or object is <b>exported</b>, so it is visible by name from outside the executable or DLL. A C++ function is exported under its decorated (mangled) name; one declared <code>extern "C"</code> follows the C naming rules.</p>`);

  /* names inside the hover boxes of the GPU page */
  F("PIXELFORMATDESCRIPTOR", "nSize", PFD, `<p><code>WORD</code>. The size of the structure; to be set to <code>sizeof(PIXELFORMATDESCRIPTOR)</code>.</p>`);
  F("PIXELFORMATDESCRIPTOR", "nVersion", PFD, `<p><code>WORD</code>. The version of the structure; to be set to 1.</p>`);
  F("PIXELFORMATDESCRIPTOR", "cDepthBits", PFD, `<p><code>BYTE</code>. The number of bits of the depth buffer.</p>`);
  const USER = LEARN+"windows/win32/api/winuser/", WC = USER+"ns-winuser-wndclassa";
  W("wglDeleteContext", "Windows function", GDI+"nf-wingdi-wgldeletecontext", sig("BOOL wglDeleteContext(HGLRC context)") + `<p>Deletes an OpenGL rendering context.</p>`);
  W("BITMAPINFO", "Windows structure", GDI+"ns-wingdi-bitmapinfo", `<p>The size and colour format of a bitmap: a <code>BITMAPINFOHEADER</code> followed by a colour table.</p>`);
  W("WNDCLASSA", "Windows structure", WC, `<p>The attributes of a window class, to be registered with <code>RegisterClassA</code>.</p>`);
  F("WNDCLASSA", "lpfnWndProc", WC, `<p><code>WNDPROC</code>. A pointer to the function that handles the window's messages.</p>`);
  F("WNDCLASSA", "hInstance", WC, `<p><code>HINSTANCE</code>. The program or DLL that contains that function.</p>`);
  F("WNDCLASSA", "lpszClassName", WC, `<p>The name of the window class.</p>`);
  W("RegisterClassA", "Windows function", USER+"nf-winuser-registerclassa", sig("ATOM RegisterClassA(const WNDCLASSA *windowClass)") + `<p>Registers a window class, so that windows of it can be made with <code>CreateWindowExA</code>.</p>`);
  W("CreateWindowExA", "Windows function", USER+"nf-winuser-createwindowexa", `<p>Creates a window of a registered class and returns its handle.</p>`);
  W("CW_USEDEFAULT", "Windows constant", USER+"nf-winuser-createwindowexa", `<p>Given as a window's position or size: Windows picks a default.</p>`);
  W("DefWindowProcA", "Windows function", USER+"nf-winuser-defwindowproca", `<p>The default handling for window messages that a program does not handle itself.</p>`);
  W("GetModuleHandle", "Windows function", LEARN+"windows/win32/api/libloaderapi/nf-libloaderapi-getmodulehandlea", `<p>Returns the handle of a module (a program or DLL) already loaded by the process. With 0 for the name, it is the program itself.</p>`);
  W("FLOAT", "Windows type", TYPES, `<p>A floating-point variable (<code>typedef float FLOAT</code>).</p>`);
  W("UINT", "Windows type", TYPES, `<p>An unsigned 32-bit integer (<code>typedef unsigned int UINT</code>).</p>`);
  W("va_list", "C type", CRT+"va-arg-va-copy-va-end-va-start", `<p>Holds the place in a list of extra arguments, for a function declared with <code>...</code>. <code>va_start</code> sets it up, <code>va_arg</code> reads the next argument, <code>va_end</code> finishes.</p>`);
  W("va_start", "C runtime macro", CRT+"va-arg-va-copy-va-end-va-start", sig("void va_start(va_list list, last)") + `<p>Points <code>list</code> at the first extra argument. <code>last</code> is the parameter just before the <code>...</code></p>`);
  W("va_arg", "C runtime macro", CRT+"va-arg-va-copy-va-end-va-start", sig("type va_arg(va_list list, type)") + `<p>Returns the next extra argument, read as <code>type</code>, and moves on to the one after it. The code has to know the types: nothing checks them.</p>`);
  W("va_end", "C runtime macro", CRT+"va-arg-va-copy-va-end-va-start", sig("void va_end(va_list list)") + `<p>Ends the use of a <code>va_list</code>. It must be called before the function returns.</p>`);
  W("__stdcall", "calling convention", LEARN+"cpp/cpp/stdcall", `<p>How a function takes its arguments and who removes them from the stack; the Windows API uses it. It matters in 32-bit programs. Compilers for x64 accept the word and ignore it.</p>`);
  W("alignas", "C++ keyword", LEARN+"cpp/cpp/alignas-specifier", `<p>Asks the compiler to place a variable or type at an address that is a multiple of the given number. <code>alignas(16)</code> makes an array safe to read with an aligned 128-bit load.</p>`);
  W("FALSE", "Windows constant", TYPES, `<p>0, for the Windows type <code>BOOL</code>, which is an <code>int</code>.</p>`);
  W("TRUE", "Windows constant", TYPES, `<p>1, for the Windows type <code>BOOL</code>, which is an <code>int</code>.</p>`);
  W("fprintf", "C runtime function", CRT+"fprintf-fprintf-l-fwprintf-fwprintf-l", sig("int fprintf(FILE *stream, const char *format, ...)") + `<p>Writes formatted text to a file stream. The format string says how each further argument is printed: <code>%u</code> an unsigned integer, <code>%f</code> a floating-point number. It returns the number of characters written. The test program writes its results to <code>stderr</code>.</p>`);
  W("printf", "C runtime function", CRT+"printf-printf-l-wprintf-wprintf-l", sig("int printf(const char *format, ...)") + `<p><code>fprintf</code> to <code>stdout</code>: formatted text to standard output.</p>`);
  W("stderr", "C runtime stream", CRT.replace("reference/","")+"stdin-stdout-stderr", `<p>The standard error stream, a <code>FILE *</code> that every C program has. Console programs write diagnostics there, separate from <code>stdout</code>, so the two can be redirected apart.</p>`);
  W("stdout", "C runtime stream", CRT.replace("reference/","")+"stdin-stdout-stderr", `<p>The standard output stream, a <code>FILE *</code> that every C program has.</p>`);
  W("fabsf", "C runtime function", CRT+"fabs-fabsf-fabsl", sig("float fabsf(float x)") + `<p>The absolute value.</p>`);
  W("cosf", "C runtime function", CRT+"cos-cosf-cosl", sig("float cosf(float x)") + `<p>The cosine. The angle is in radians.</p>`);
  W("sinf", "C runtime function", CRT+"sin-sinf-sinl", sig("float sinf(float x)") + `<p>The sine. The angle is in radians.</p>`);
  W("roundf", "C runtime function", CRT+"round-roundf-roundl", sig("float roundf(float x)") + `<p>Rounds to the nearest whole number; halfway cases go away from zero.</p>`);
  W("size_t", "C type", LEARN+"cpp/c-runtime-library/standard-types", `<p>The type of the result of <code>sizeof</code>: an unsigned integer, 64 bits wide in a 64-bit program.</p>`);
  W("uintptr_t", "C type", LEARN+"cpp/c-runtime-library/standard-types", `<p>An unsigned integer wide enough to hold a pointer.</p>`);
  [8, 16, 32, 64].forEach(n => ["", "u"].forEach(u => W(`${u}int${n}_t`, "C type", LEARN+"cpp/standard-library/cstdint", `<p>${u ? "An unsigned" : "A signed"} integer of exactly ${n} bits, from <code>stdint.h</code>.</p>`)));
})();
