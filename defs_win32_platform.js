/* Hover notes for the Windows names on the platform-layer page that defs_win32.js does not cover.
   Checked against Microsoft Learn; the wording is our own. Not source code. */
(function(){
  const D = window.DEFS = window.DEFS || {};
  const L = "https://learn.microsoft.com/en-us/", API = L+"windows/win32/api/", W = L+"windows/win32/", CC = L+"cpp/build/reference/";
  const DS = L+"previous-versions/windows/desktop/";
  const add = (name, kind, url, html, label) => { if(D[name]) return; D[name] = {kind, prose:true, label, versions:[{day:0,
    doc: html + `<p><a class="iguide" href="${url}" target="_blank" rel="noopener">Microsoft Learn ↗</a></p>`}]}; };
  const sig = s => `<p><code>${s}</code></p>`;
  const O = (key, label, url, html) => add(key, "build option", url, `<p>${html}</p>`, label);
  const F = (name, url, s, html) => add(name, "Windows function", url, sig(s)+`<p>${html}</p>`);
  const fn = (group, name) => API+group+"/nf-"+group+"-"+name;
  const st = (group, name) => API+group+"/ns-"+group+"-"+name;

  /* window and messages */
  F("BeginPaint", fn("winuser","beginpaint"), "HDC BeginPaint(HWND window, LPPAINTSTRUCT paint)",
    "Starts the answer to <code>WM_PAINT</code>: returns a device context to draw with and fills in the rectangle that needs painting. Every call is paired with <code>EndPaint</code>.");
  F("EndPaint", fn("winuser","endpaint"), "BOOL EndPaint(HWND window, const PAINTSTRUCT *paint)",
    "Ends the painting that <code>BeginPaint</code> started.");
  F("DefWindowProc", fn("winuser","defwindowproca"), "LRESULT DefWindowProc(HWND window, UINT message, WPARAM wParam, LPARAM lParam)",
    "Windows’ own handling of a message. A window procedure passes on to it whatever it does not handle itself.");
  F("GetMessage", fn("winuser","getmessage"), "BOOL GetMessage(LPMSG message, HWND window, UINT first, UINT last)",
    "Takes the next message from the thread’s queue, and <b>waits</b> if there is none. Returns 0 for <code>WM_QUIT</code> and -1 on an error.");
  F("GetMessageA", fn("winuser","getmessagea"), "BOOL GetMessageA(LPMSG message, HWND window, UINT first, UINT last)",
    "The form of <code>GetMessage</code> for 8-bit characters. It takes the next message from the thread’s queue and <b>waits</b> if there is none.");
  F("PeekMessage", fn("winuser","peekmessagea"), "BOOL PeekMessage(LPMSG message, HWND window, UINT first, UINT last, UINT remove)",
    "Looks in the queue and <b>returns at once</b>, with or without a message. With <code>PM_REMOVE</code> the message is taken out.");
  F("TranslateMessage", fn("winuser","translatemessage"), "BOOL TranslateMessage(const MSG *message)",
    "Turns key messages into character messages, which are posted to the same queue.");
  F("DispatchMessage", fn("winuser","dispatchmessage"), "LRESULT DispatchMessage(const MSG *message)",
    "Hands a message to the window procedure of its window.");
  F("DispatchMessageA", fn("winuser","dispatchmessagea"), "LRESULT DispatchMessageA(const MSG *message)",
    "The form of <code>DispatchMessage</code> for 8-bit characters.");
  F("GetClientRect", fn("winuser","getclientrect"), "BOOL GetClientRect(HWND window, LPRECT rect)",
    "Gives the size of the window’s client area, the part inside the frame and title bar. <code>left</code> and <code>top</code> are 0.");
  F("ShowWindow", fn("winuser","showwindow"), "BOOL ShowWindow(HWND window, int how)", "Sets how a window is shown: visible, hidden, minimized or maximized.");
  F("UpdateWindow", fn("winuser","updatewindow"), "BOOL UpdateWindow(HWND window)", "Sends <code>WM_PAINT</code> to the window at once if any part of it needs painting.");
  F("LoadCursor", fn("winuser","loadcursora"), "HCURSOR LoadCursor(HINSTANCE instance, LPCSTR name)", "Gives a handle to a mouse pointer shape. With instance 0 it names one of Windows’ own, such as <code>IDC_ARROW</code>.");
  F("SetProcessDpiAwarenessContext", fn("winuser","setprocessdpiawarenesscontext"), "BOOL SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT value)",
    "Declares by a call how the process handles screens of different pixel densities. Microsoft recommends the application manifest for this.");

  /* drawing */
  F("BitBlt", fn("wingdi","bitblt"), "BOOL BitBlt(HDC dest, int x, int y, int width, int height, HDC source, int x1, int y1, DWORD operation)",
    "Copies a rectangle of pixels from one device context to another.");
  F("StretchDIBits", fn("wingdi","stretchdibits"), "int StretchDIBits(HDC dest, int xDest, int yDest, int wDest, int hDest, int xSrc, int ySrc, int wSrc, int hSrc, const VOID *bits, const BITMAPINFO *info, UINT usage, DWORD operation)",
    "Copies a rectangle of a bitmap in the program’s own memory to a device context, stretching or shrinking it to the destination size.");
  F("CreateDIBSection", fn("wingdi","createdibsection"), "HBITMAP CreateDIBSection(HDC dc, const BITMAPINFO *info, UINT usage, VOID **bits, HANDLE section, DWORD offset)",
    "Creates a bitmap whose pixel memory Windows allocates and the program may write to directly.");
  F("PatBlt", fn("wingdi","patblt"), "BOOL PatBlt(HDC dc, int x, int y, int width, int height, DWORD operation)",
    "Fills a rectangle. The operation says how, for example <code>BLACKNESS</code> or <code>WHITENESS</code>.");

  /* loading code, files, time */
  F("LoadLibrary", fn("libloaderapi","loadlibrarya"), "HMODULE LoadLibrary(LPCSTR fileName)", "Loads a DLL into the process and returns a handle to it, or 0 on failure.");
  F("LoadLibraryA", fn("libloaderapi","loadlibrarya"), "HMODULE LoadLibraryA(LPCSTR fileName)", "Loads a DLL into the process and returns a handle to it, or 0 on failure. The form that takes an 8-bit file name.");
  F("GetProcAddress", fn("libloaderapi","getprocaddress"), "FARPROC GetProcAddress(HMODULE module, LPCSTR name)", "Gives the address of a function that a loaded DLL exports, or 0 if it has no export of that name.");
  F("FreeLibrary", fn("libloaderapi","freelibrary"), "BOOL FreeLibrary(HMODULE module)", "Releases a loaded DLL. When its last user releases it, it is unloaded and its addresses are no longer valid.");
  F("CopyFile", fn("winbase","copyfile"), "BOOL CopyFile(LPCSTR existing, LPCSTR copy, BOOL failIfExists)", "Copies a file. With <code>failIfExists</code> false an existing copy is overwritten.");
  F("CompareFileTime", fn("fileapi","comparefiletime"), "LONG CompareFileTime(const FILETIME *first, const FILETIME *second)", "Returns -1, 0 or 1: the first time is earlier than, equal to, or later than the second.");
  F("GetFileAttributesEx", fn("fileapi","getfileattributesexa"), "BOOL GetFileAttributesEx(LPCSTR fileName, GET_FILEEX_INFO_LEVELS level, LPVOID information)", "Reads a file’s attributes, times and size. Fails, returning 0, if there is no such file.");
  F("CreateFileA", fn("fileapi","createfilea"), "HANDLE CreateFileA(LPCSTR name, DWORD access, DWORD share, LPSECURITY_ATTRIBUTES security, DWORD disposition, DWORD flags, HANDLE templateFile)", "Opens or creates a file and returns a handle, or <code>INVALID_HANDLE_VALUE</code> on failure.");
  F("ReadFile", fn("fileapi","readfile"), "BOOL ReadFile(HANDLE file, LPVOID buffer, DWORD toRead, LPDWORD read, LPOVERLAPPED overlapped)", "Reads bytes from a file into memory and reports how many were read.");
  F("WriteFile", fn("fileapi","writefile"), "BOOL WriteFile(HANDLE file, LPCVOID buffer, DWORD toWrite, LPDWORD written, LPOVERLAPPED overlapped)", "Writes bytes from memory to a file and reports how many were written.");
  F("ReadDirectoryChangesW", fn("winbase","readdirectorychangesw"), "BOOL ReadDirectoryChangesW(HANDLE directory, …)", "Reports changes made to the files in a directory, so that a program need not keep asking.");
  F("Sleep", fn("synchapi","sleep"), "void Sleep(DWORD milliseconds)", "Gives up the processor for at least roughly this long. How close the wait is depends on the timer resolution.");
  F("timeBeginPeriod", fn("timeapi","timebeginperiod"), "MMRESULT timeBeginPeriod(UINT milliseconds)", "Asks for a finer timer resolution, which makes <code>Sleep</code> more exact. Paired with <code>timeEndPeriod</code>.");
  add("SUCCEEDED", "Windows macro", fn("winerror","succeeded"), "<p>True if a COM result code, an <code>HRESULT</code>, means success, which is any value of 0 or more.</p>");

  /* controller and sound */
  F("XInputGetState", fn("xinput","xinputgetstate"), "DWORD XInputGetState(DWORD userIndex, XINPUT_STATE *state)", "Reads the buttons, triggers and sticks of the pad in one of four slots. Returns <code>ERROR_SUCCESS</code>, or <code>ERROR_DEVICE_NOT_CONNECTED</code> for an empty slot.");
  F("XInputSetState", fn("xinput","xinputsetstate"), "DWORD XInputSetState(DWORD userIndex, XINPUT_VIBRATION *vibration)", "Sets the speed of the pad’s two vibration motors.");
  add("GetCurrentPosition", "DirectSound method", DS+"ee418062(v=vs.85)", sig("HRESULT GetCurrentPosition(LPDWORD playCursor, LPDWORD writeCursor)")+"<p>Reports, as byte offsets into a sound buffer, where playback is and the first place that is safe to write.</p>");
  add("Lock", "DirectSound method", DS+"ee418073(v=vs.85)", sig("HRESULT Lock(DWORD offset, DWORD bytes, LPVOID *region1, LPDWORD size1, LPVOID *region2, LPDWORD size2, DWORD flags)")+"<p>Gives pointers for writing a stretch of the sound buffer: two of them when the stretch runs over the end.</p>");

  /* types */
  const T = (name, url, html) => add(name, "Windows type", url, `<p>${html}</p>`);
  T("BITMAPINFOHEADER", st("wingdi","bitmapinfoheader"), "Describes a device-independent bitmap: its size, its height (negative for top row first), bits per pixel and compression.");
  T("RECT", st("windef","rect"), "A rectangle as four coordinates: <code>left</code>, <code>top</code>, <code>right</code>, <code>bottom</code>.");
  T("MSG", st("winuser","msg"), "One message from the queue: the window, the message number, two values, the time and the pointer position.");
  T("PAINTSTRUCT", st("winuser","paintstruct"), "Filled in by <code>BeginPaint</code>: the device context and the rectangle that needs painting.");
  T("WNDCLASS", st("winuser","wndclassa"), "Describes a window class: its name, its window procedure, style flags, icon, pointer and background.");
  T("FILETIME", st("minwinbase","filetime"), "A time as Windows keeps it for files: a 64-bit count of 100-nanosecond steps since 1601, in two halves.");
  T("WIN32_FILE_ATTRIBUTE_DATA", st("fileapi","win32_file_attribute_data"), "A file’s attributes, times and size, filled in by <code>GetFileAttributesEx</code>.");
  add("GetFileExInfoStandard", "Windows constant", API+"minwinbase/ne-minwinbase-get_fileex_info_levels", "<p>Asks <code>GetFileAttributesEx</code> for the standard set of attributes.</p>");
  const DT = W+"winprog/windows-data-types";
  T("HMODULE", DT, "A handle to a loaded program or DLL.");
  T("SHORT", DT, "A signed 16-bit integer.");
  T("VOID", DT, "Windows’ spelling of <code>void</code>.");

  /* constants */
  const C = (name, url, html) => add(name, "Windows constant", url, `<p>${html}</p>`);
  const msg = (name, path, html) => add(name, "window message", W+path, `<p>${html}</p>`);
  msg("WM_CLOSE", "winmsg/wm-close", "The user asked for the window to be closed. Passed to <code>DefWindowProc</code>, it destroys the window.");
  msg("WM_PAINT", "gdi/wm-paint", "Part of the window needs to be drawn again.");
  msg("WM_QUIT", "winmsg/wm-quit", "The program is to end. It makes <code>GetMessage</code> return 0.");
  msg("WM_SIZE", "winmsg/wm-size", "The window’s size has changed. Sent directly to the window procedure.");
  msg("WM_KEYDOWN", "inputdev/wm-keydown", "A key went down. <code>wParam</code> is its virtual-key code; bits of <code>lParam</code> give the repeat count, the scan code and whether it was already down.");
  msg("WM_KEYUP", "inputdev/wm-keyup", "A key was released.");
  msg("WM_SYSKEYDOWN", "inputdev/wm-syskeydown", "A key went down while Alt was held, or F10 was pressed.");
  msg("WM_SYSKEYUP", "inputdev/wm-syskeyup", "The release that goes with <code>WM_SYSKEYDOWN</code>.");
  C("PM_REMOVE", fn("winuser","peekmessagea"), "<code>PeekMessage</code> takes the message out of the queue.");
  C("CS_OWNDC", W+"winmsg/window-class-styles", "Window class style: each window of the class gets a device context of its own.");
  C("WS_OVERLAPPEDWINDOW", W+"winmsg/window-styles", "Window style of an ordinary top-level window: title bar, frame, system menu, minimize and maximize boxes.");
  C("WS_VISIBLE", W+"winmsg/window-styles", "Window style: the window is visible from the start.");
  C("BLACKNESS", fn("wingdi","patblt"), "Fill operation: black.");
  C("WHITENESS", fn("wingdi","patblt"), "Fill operation: white.");
  C("BI_RGB", st("wingdi","bitmapinfoheader"), "The pixels are not compressed.");
  C("ERROR_DEVICE_NOT_CONNECTED", fn("xinput","xinputgetstate"), "The result for a controller slot with nothing in it.");
  C("XUSER_MAX_COUNT", W+"xinput/getting-started-with-xinput", "The number of controller slots XInput has: four.");
  C("CREATE_ALWAYS", fn("fileapi","createfilea"), "Create the file, replacing one that exists.");
  C("GENERIC_WRITE", fn("fileapi","createfilea"), "Open the file for writing.");
  C("CREATE_WAITABLE_TIMER_HIGH_RESOLUTION", fn("synchapi","createwaitabletimerexw"), "Makes a high-resolution waitable timer. Windows 10, version 1803, and later.");

  /* names met inside the boxes and the build script */
  T("LRESULT", DT, "The signed, pointer-sized value a window procedure returns.");
  T("WPARAM", DT, "An unsigned, pointer-sized message value.");
  T("LPARAM", DT, "A signed, pointer-sized message value.");
  T("HINSTANCE", DT, "A handle to a loaded program or DLL; <code>WinMain</code> receives the program’s own.");
  T("LPSTR", DT, "A pointer to a string of 8-bit characters.");
  T("LARGE_INTEGER", API+"winnt/ns-winnt-large_integer-r1", "A 64-bit integer; <code>QuadPart</code> is the whole value.");
  T("XINPUT_STATE", st("xinput","xinput_state"), "A packet number and the pad’s buttons, triggers and sticks.");
  T("XINPUT_VIBRATION", st("xinput","xinput_vibration"), "The speeds of the two vibration motors.");
  T("WIN32_FIND_DATA", st("minwinbase","win32_find_dataa"), "What a file search returns: name, attributes, size and times.");
  T("LPDIRECTSOUNDBUFFER", DS+"ee418055(v=vs.85)", "A pointer to a DirectSound buffer.");
  F("FindFirstFileA", fn("fileapi","findfirstfilea"), "HANDLE FindFirstFileA(LPCSTR pattern, LPWIN32_FIND_DATAA data)", "Looks for the first file that matches and fills in its details. The search is closed with <code>FindClose</code>.");
  F("FindClose", fn("fileapi","findclose"), "BOOL FindClose(HANDLE search)", "Ends a file search.");
  F("GetFileAttributesExA", fn("fileapi","getfileattributesexa"), "BOOL GetFileAttributesExA(LPCSTR fileName, GET_FILEEX_INFO_LEVELS level, LPVOID information)", "Reads a file’s attributes, times and size. Fails if there is no such file.");
  add("Unlock", "DirectSound method", DS+"ee418055(v=vs.85)", "<p>Hands back the stretch of a sound buffer that <code>Lock</code> gave out, so that it can be played.</p>");
  C("MAX_PATH", W+"fileio/maximum-file-path-limitation", "The classic limit on the length of a path: 260 characters.");
  C("INVALID_HANDLE_VALUE", fn("fileapi","createfilea"), "What functions such as <code>CreateFile</code> return when they fail.");
  msg("WM_ACTIVATEAPP", "winmsg/wm-activateapp", "The program’s window gained or lost the focus to another program.");
  msg("WM_DESTROY", "winmsg/wm-destroy", "The window is being destroyed.");
  C("DIB_RGB_COLORS", fn("wingdi","stretchdibits"), "The bitmap holds colour values, not indexes into a palette.");
  C("SRCCOPY", fn("wingdi","stretchdibits"), "Copy the source pixels as they are.");
  C("GENERIC_READ", fn("fileapi","createfilea"), "Open the file for reading.");
  C("FILE_SHARE_READ", fn("fileapi","createfilea"), "Others may open the file for reading meanwhile.");
  C("OPEN_EXISTING", fn("fileapi","createfilea"), "Open only a file that already exists.");
  add("QuadPart", "member of LARGE_INTEGER", API+"winnt/ns-winnt-large_integer-r1", "<p>The 64-bit value as one number.</p>");
  add("ftLastWriteTime", "member of WIN32_FIND_DATA", st("minwinbase","win32_find_dataa"), "<p>When the file was last written.</p>");
  O("opt.echo","echo",L+"windows-server/administration/windows-commands/echo","Command prompt: prints its text. Here <code>&gt;</code> sends it into a file, which is how the lock file comes to exist.");
  O("opt.del","del",L+"windows-server/administration/windows-commands/del","Command prompt: deletes files.");

  add("opt.ccf", "build.bat variable", CC+"compiler-options", "<p>The compiler options, set once in <code>build.bat</code> and used for both compilations. On day 22:</p><p><code>-MT -nologo -Gm- -GR- -EHa- -Od -Oi -WX -W4 -wd4201 -wd4100 -wd4189 -DHANDMADE_INTERNAL=1 -DHANDMADE_SLOW=1 -DHANDMADE_WIN32=1 -FC -Z7</code></p>", "CommonCompilerFlags");
  add("opt.clf", "build.bat variable", CC+"linker-options", "<p>The linker options and libraries, set once in <code>build.bat</code>. On day 22:</p><p><code>-incremental:no -opt:ref user32.lib gdi32.lib winmm.lib</code></p>", "CommonLinkerFlags");
  add("opt.gss", "exported function", CC+"export-exports-a-function", "<p>The name under which <code>handmade.dll</code> offers the function that makes sound. The platform layer looks it up with <code>GetProcAddress</code>.</p>", "GameGetSoundSamples");

  /* diagram and running text: names whose box is filed under another key */
  add("ex.Red", "value in this example", st("wingdi","bitmapinfoheader"), "<p>One of the three colour bytes of the pixel being written, 0 to 255.</p>", "Red");
  add("ex.Memory", "value in this example", API+"wingdi/ns-wingdi-bitmapinfo", "<p>The address of the first byte of the bitmap’s pixels, here the small buffer drawn above.</p>", "Memory");
  const DG = window.DIAG = window.DIAG || {};
  const alias = (where, name, key) => { (DG[where] = DG[where] || {})[name] = key; };
  alias(4,"Red","ex.Red"); alias(4,"Memory","ex.Memory"); alias(4,"biHeight","BITMAPINFOHEADER.biHeight");
  /* shortened names in the diagrams stand for these variables */
  [[24,"FrameBoundary","ExpectedFrameBoundaryByte"],[24,"BytesPerFrame","ExpectedSoundBytesPerFrame"],[25,"StickX","StickAverageX"],[25,"StickY","StickAverageY"]]
    .forEach(([d,short,full])=>{ const k = DG[d] && DG[d][full]; if(k) alias(d,short,k); });
  alias("text","cl","opt.cl"); alias("text","GameGetSoundSamples","opt.gss"); alias("text","biHeight","BITMAPINFOHEADER.biHeight");

  /* members of Windows structures: placed on their own uses, since the words are common ones */
  const M = (name, type, url, html) => add(type+"."+name, "member of "+type, url, `<p>${html}</p>`, name);
  const bi = st("wingdi","bitmapinfoheader");
  M("biSize","BITMAPINFOHEADER",bi,"The size of the header itself, in bytes.");
  M("biWidth","BITMAPINFOHEADER",bi,"Width of the bitmap in pixels.");
  M("biHeight","BITMAPINFOHEADER",bi,"Height in pixels. Positive: the first row in memory is the bottom one. Negative: it is the top one.");
  M("biPlanes","BITMAPINFOHEADER",bi,"Must be 1.");
  M("biBitCount","BITMAPINFOHEADER",bi,"Bits per pixel.");
  M("biCompression","BITMAPINFOHEADER",bi,"How the pixels are packed; <code>BI_RGB</code> means not compressed.");
  M("bmiHeader","BITMAPINFO",st("wingdi","bitmapinfo"),"The <code>BITMAPINFOHEADER</code> at the start of the description.");
  M("rcPaint","PAINTSTRUCT",st("winuser","paintstruct"),"The rectangle that needs painting.");
  M("hdc","PAINTSTRUCT",st("winuser","paintstruct"),"The device context to draw with.");
  const wc = st("winuser","wndclassa");
  M("style","WNDCLASSA",wc,"Flags for the behaviour shared by windows of the class.");
  M("lpfnWndProc","WNDCLASSA",wc,"Pointer to the window procedure.");
  M("hInstance","WNDCLASSA",wc,"The program the window procedure belongs to.");
  M("hCursor","WNDCLASSA",wc,"The mouse pointer shown over the window. With 0 the program has to set it itself.");
  M("lpszClassName","WNDCLASSA",wc,"The name under which the class is registered.");
  const rc = st("windef","rect");
  M("left","RECT",rc,"x coordinate of the left edge."); M("top","RECT",rc,"y coordinate of the top edge.");
  M("right","RECT",rc,"x coordinate just past the right edge."); M("bottom","RECT",rc,"y coordinate just past the bottom edge.");
  M("message","MSG",st("winuser","msg"),"The message number.");
  M("wParam","MSG",st("winuser","msg"),"A value whose meaning depends on the message.");
  M("lParam","MSG",st("winuser","msg"),"A second value whose meaning depends on the message.");

  /* build.bat: compiler and linker options, placed on their own lines */
  O("opt.cl","cl",CC+"compiler-command-line-syntax","Microsoft’s C and C++ compiler. What follows <code>/link</code> goes to the linker. A hyphen may be written for the slash of an option.");
  O("opt.LD","/LD",CC+"md-mt-ld-use-run-time-library","Compiler option: build a DLL.");
  O("opt.Fm","/Fm",CC+"fm-name-mapfile","Compiler option: write a map file, a list of where each function ended up. The name follows.");
  O("opt.link","/link",CC+"link-pass-options-to-linker","Everything after this is passed to the linker.");
  O("opt.incremental","/INCREMENTAL:NO",CC+"incremental-link-incrementally","Linker option: link from scratch each time.");
  O("opt.opt","/OPT:REF",CC+"opt-optimizations","Linker option: leave out functions and data that nothing refers to.");
  O("opt.PDB","/PDB",CC+"pdb-use-program-database","Linker option: the name of the debug information file.");
  O("opt.EXPORT","/EXPORT",CC+"export-exports-a-function","Linker option: make a function visible to <code>GetProcAddress</code>.");

  /* put the member and option boxes on their places in the excerpts and in the boxes made from the source */
  const U = window.USES = window.USES || {keys:[], at:{}, boxes:{}};
  const MEMBERS = {biSize:"BITMAPINFOHEADER",biWidth:"BITMAPINFOHEADER",biHeight:"BITMAPINFOHEADER",biPlanes:"BITMAPINFOHEADER",biBitCount:"BITMAPINFOHEADER",
    biCompression:"BITMAPINFOHEADER",bmiHeader:"BITMAPINFO",rcPaint:"PAINTSTRUCT",hdc:"PAINTSTRUCT",style:"WNDCLASSA",lpfnWndProc:"WNDCLASSA",hInstance:"WNDCLASSA",hCursor:"WNDCLASSA",
    lpszClassName:"WNDCLASSA",left:"RECT",top:"RECT",right:"RECT",bottom:"RECT",message:"MSG",wParam:"MSG",lParam:"MSG"};
  const FLAGS = {cl:"opt.cl",LD:"opt.LD",Fmhandmade:"opt.Fm",Fmwin32_handmade:"opt.Fm",link:"opt.link",incremental:"opt.incremental",opt:"opt.opt",PDB:"opt.PDB",EXPORT:"opt.EXPORT", echo:"opt.echo", del:"opt.del", CommonCompilerFlags:"opt.ccf", CommonLinkerFlags:"opt.clf", GameGetSoundSamples:"opt.gss"};
  const index = k => { let i = U.keys.indexOf(k); if(i < 0) i = U.keys.push(k)-1; return i+1; };
  const put = (day, file, start, text) => text.split("\n").forEach((line, n) => {
    const names = {};
    if(file === "build.bat") (line.match(/[A-Za-z_]\w*/g)||[]).forEach(w => { if(FLAGS[w]) names[w] = index(FLAGS[w]); });
    else for(const m of line.matchAll(/(?:\.|->)\s*([A-Za-z_]\w*)/g)) if(MEMBERS[m[1]]) names[m[1]] = index(MEMBERS[m[1]]+"."+m[1]);
    if(!Object.keys(names).length) return;
    const f = U.at[day+"~"+file] = U.at[day+"~"+file] || {};
    const t = f[start+n] = f[start+n] || {}; for(const k in names) if(!t[k]) t[k] = names[k];
  });
  Object.values(window.SNIPPETS || {}).forEach(s => put(s.day, s.file, s.start, s.text));
  Object.values(U.boxes).length && Object.entries(U.boxes).forEach(([k,b]) => { const p = k.split("~"); put(+p[2], p[3], +p[4], b[1]); });
})();
