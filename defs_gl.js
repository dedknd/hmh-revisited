/* Hover notes for the OpenGL names on the GPU page (not source code): functions, constants and types
   that come from the OpenGL headers, not from the game's source. Checked against the Khronos
   reference pages and gl.xml (the OpenGL registry, which gives the values); the wording is our own. */
(function(){
  const D = window.DEFS = window.DEFS || {};
  const R4 = "https://registry.khronos.org/OpenGL-Refpages/gl4/html/", R2 = "https://registry.khronos.org/OpenGL-Refpages/gl2.1/xhtml/";
  const SPEC = "https://registry.khronos.org/OpenGL/specs/gl/glspec46.core.pdf";
  const G = (name, kind, url, html) => { D[name] = {kind, prose:true, versions:[{day:0,
    doc: html + `<p><a class="iguide" href="${url}" target="_blank" rel="noopener">Khronos reference ↗</a></p>`}]}; };
  const sig = s => `<p><code>${s}</code></p>`;
  const OLD = `<p>Part of the old fixed-function OpenGL: the registry lists it among the OpenGL 1.0 features removed from the <b>core profile</b> in OpenGL 3.2.</p>`;
  const CORE = `<p>The registry lists it among the OpenGL 1.0 features removed from the <b>core profile</b> in OpenGL 3.2.</p>`;

  /* types */
  G("GLuint", "OpenGL type", SPEC, `<p>An unsigned 32-bit integer (<code>typedef unsigned int GLuint</code>). OpenGL names its objects, such as textures and shader programs, with GLuint numbers.</p>`);
  G("GLint", "OpenGL type", SPEC, `<p>A signed 32-bit integer (<code>typedef int GLint</code>).</p>`);
  G("GLsizei", "OpenGL type", SPEC, `<p>A signed 32-bit integer used for sizes and counts (<code>typedef int GLsizei</code>).</p>`);
  G("GLenum", "OpenGL type", SPEC, `<p>An unsigned 32-bit integer holding one of the <code>GL_</code> constants (<code>typedef unsigned int GLenum</code>).</p>`);

  /* functions */
  G("glViewport", "OpenGL function", R4+"glViewport.xhtml", sig("void glViewport(GLint x, GLint y, GLsizei width, GLsizei height)") +
    `<p>Sets the rectangle of the window that drawing maps to: coordinates from −1 to 1 are stretched over <code>width</code> by <code>height</code> pixels starting at <code>x</code>, <code>y</code>.</p>`);
  G("glScissor", "OpenGL function", R4+"glScissor.xhtml", sig("void glScissor(GLint x, GLint y, GLsizei width, GLsizei height)") +
    `<p>Sets the scissor box, in window pixels. While the scissor test is enabled, drawing outside the box is discarded.</p>`);
  G("glBindTexture", "OpenGL function", R4+"glBindTexture.xhtml", sig("void glBindTexture(GLenum target, GLuint texture)") +
    `<p>Makes texture number <code>texture</code> the current one for <code>target</code>, for example <code>GL_TEXTURE_2D</code>; later texture calls on that target act on it. The first bind of a number creates the texture. Number 0 is the default texture.</p>`);
  G("glTexImage2D", "OpenGL function", R4+"glTexImage2D.xhtml", sig("void glTexImage2D(GLenum target, GLint level, GLint internalformat, GLsizei width, GLsizei height, GLint border, GLenum format, GLenum type, const void *pixels)") +
    `<p>Gives the bound texture an image of <code>width</code> by <code>height</code> texels, copying it from <code>pixels</code> in memory. <code>format</code> and <code>type</code> say how the pixels in memory are laid out (for example <code>GL_BGRA_EXT</code>, <code>GL_UNSIGNED_BYTE</code>); <code>internalformat</code> says how OpenGL should store them (for example <code>GL_RGBA8</code>). <code>level</code> 0 is the full-size image; higher levels are smaller mipmaps.</p>`);
  G("glTexImage3D", "OpenGL function", R4+"glTexImage3D.xhtml", sig("void glTexImage3D(GLenum target, GLint level, GLint internalformat, GLsizei width, GLsizei height, GLsizei depth, GLint border, GLenum format, GLenum type, const void *pixels)") +
    `<p>Like <code>glTexImage2D</code> with a third size. With the target <code>GL_TEXTURE_2D_ARRAY</code>, <code>depth</code> is the number of 2D layers in the array. <code>pixels</code> may be 0, which sets aside the storage without filling it.</p>`);
  G("glTexSubImage3D", "OpenGL function", R4+"glTexSubImage3D.xhtml", sig("void glTexSubImage3D(GLenum target, GLint level, GLint xoffset, GLint yoffset, GLint zoffset, GLsizei width, GLsizei height, GLsizei depth, GLenum format, GLenum type, const void *pixels)") +
    `<p>Replaces a box-shaped part of an existing 3D or array texture with new pixels, without reallocating it. For an array texture, <code>zoffset</code> picks the first layer.</p>`);
  G("glTexParameteri", "OpenGL function", R4+"glTexParameter.xhtml", sig("void glTexParameteri(GLenum target, GLenum pname, GLint param)") +
    `<p>Sets one setting <code>pname</code> of the bound texture, for example its filtering (<code>GL_TEXTURE_MIN_FILTER</code>, <code>GL_TEXTURE_MAG_FILTER</code>) or what happens outside the 0 to 1 range (<code>GL_TEXTURE_WRAP_S</code>, <code>GL_TEXTURE_WRAP_T</code>).</p>`);
  G("glTexEnvi", "OpenGL function", R2+"glTexEnv.xml", sig("void glTexEnvi(GLenum target, GLenum pname, GLint param)") +
    `<p>Sets how a texture's colour is combined with the incoming colour of what is drawn. With <code>GL_TEXTURE_ENV</code> and <code>GL_TEXTURE_ENV_MODE</code>, the choices include <code>GL_MODULATE</code>, <code>GL_REPLACE</code>, <code>GL_DECAL</code>, <code>GL_BLEND</code> and <code>GL_ADD</code>.</p>` + OLD);
  G("glEnable", "OpenGL function", R4+"glEnable.xhtml", sig("void glEnable(GLenum cap)") +
    `<p>Switches on one OpenGL capability, such as blending, depth testing or the scissor test; <code>glDisable</code> switches it off.</p>`);
  G("glClearColor", "OpenGL function", R4+"glClearColor.xhtml", sig("void glClearColor(GLfloat red, GLfloat green, GLfloat blue, GLfloat alpha)") +
    `<p>Sets the colour that <code>glClear</code> fills the colour buffers with. Each value is clamped to 0 to 1.</p>`);
  G("glClear", "OpenGL function", R4+"glClear.xhtml", sig("void glClear(GLbitfield mask)") +
    `<p>Fills the buffers named in <code>mask</code> with their clear values: <code>GL_COLOR_BUFFER_BIT</code>, <code>GL_DEPTH_BUFFER_BIT</code>, <code>GL_STENCIL_BUFFER_BIT</code>, combined with <code>|</code>. The scissor box limits it.</p>`);
  G("glDepthFunc", "OpenGL function", R4+"glDepthFunc.xhtml", sig("void glDepthFunc(GLenum func)") +
    `<p>Sets the comparison the depth test uses to decide whether a new fragment is kept, for example <code>GL_LEQUAL</code> (closer or equal) or <code>GL_ALWAYS</code>.</p>`);
  G("glDrawArrays", "OpenGL function", R4+"glDrawArrays.xhtml", sig("void glDrawArrays(GLenum mode, GLint first, GLsizei count)") +
    `<p>Draws <code>count</code> vertices from the enabled vertex arrays, starting at vertex <code>first</code>, as primitives of kind <code>mode</code>, for example <code>GL_TRIANGLES</code> or <code>GL_TRIANGLE_STRIP</code>.</p>`);
  G("glMatrixMode", "OpenGL function", R2+"glMatrixMode.xml", sig("void glMatrixMode(GLenum mode)") +
    `<p>Chooses which matrix later matrix calls change: <code>GL_MODELVIEW</code>, <code>GL_PROJECTION</code> or <code>GL_TEXTURE</code>.</p>` + OLD);
  G("glLoadIdentity", "OpenGL function", R2+"glLoadIdentity.xml", sig("void glLoadIdentity(void)") +
    `<p>Sets the current matrix (see <code>glMatrixMode</code>) to the identity matrix, which leaves coordinates unchanged.</p>` + OLD);
  G("glBegin", "OpenGL function", R2+"glBegin.xml", sig("void glBegin(GLenum mode)") +
    `<p>Starts a list of vertices, given one call at a time, that ends with <code>glEnd</code>. <code>mode</code> says how they form shapes; with <code>GL_TRIANGLES</code> every three vertices make a triangle.</p>` + OLD);
  G("glEnd", "OpenGL function", R2+"glBegin.xml", sig("void glEnd(void)") + `<p>Ends the list of vertices started by <code>glBegin</code>.</p>` + OLD);
  G("glTexCoord2f", "OpenGL function", R2+"glTexCoord.xml", sig("void glTexCoord2f(GLfloat s, GLfloat t)") +
    `<p>Sets the texture coordinate that the next vertex will carry: where in the texture (0 to 1 across, 0 to 1 up) that corner reads from.</p>` + OLD);
  G("glVertex2f", "OpenGL function", R2+"glVertex.xml", sig("void glVertex2f(GLfloat x, GLfloat y)") +
    `<p>Gives one vertex between <code>glBegin</code> and <code>glEnd</code>, with <i>z</i> 0. It takes the current colour and texture coordinate with it.</p>` + OLD);
  G("glVertex3f", "OpenGL function", R2+"glVertex.xml", sig("void glVertex3f(GLfloat x, GLfloat y, GLfloat z)") +
    `<p>Gives one vertex between <code>glBegin</code> and <code>glEnd</code>. It takes the current colour and texture coordinate with it.</p>` + OLD);
  G("glGetError", "OpenGL function", R4+"glGetError.xhtml", sig("GLenum glGetError(void)") +
    `<p>Returns one recorded error flag, such as <code>GL_INVALID_ENUM</code> or <code>GL_INVALID_OPERATION</code>, and clears it, or <code>GL_NO_ERROR</code> when none is set. If several are set, it is called repeatedly until it returns <code>GL_NO_ERROR</code>. It says which kind of error happened, not which call caused it, so it has to be called after the calls being checked.</p>`);
  G("ARB_buffer_storage", "OpenGL extension", "https://registry.khronos.org/OpenGL/extensions/ARB/ARB_buffer_storage.txt",
    `<p>Adds <code>glBufferStorage</code>, which creates a buffer of fixed size that can stay mapped into the program's address space while the GPU uses it (<code>GL_MAP_PERSISTENT_BIT</code>). The program writes into the buffer directly and fences the GPU itself. Part of core OpenGL since version 4.4.</p>`);
  G("gl/gl.h", "Windows SDK header", "https://learn.microsoft.com/en-us/windows/win32/opengl/opengl",
    `<p>The OpenGL header that ships with the Windows SDK. Microsoft documents the OpenGL it describes as version 1.1, so anything newer has to be declared by the program and fetched at run time with <code>wglGetProcAddress</code>.</p>`);
  G("opengl32.lib", "Windows SDK library", "https://learn.microsoft.com/en-us/windows/win32/opengl/opengl",
    `<p>The import library for <code>opengl32.dll</code>, Windows' OpenGL DLL. It exports the OpenGL 1.1 functions and the <code>wgl</code> functions. The graphics driver supplies the actual implementation, including newer functions, which are reached through <code>wglGetProcAddress</code>.</p>`);
  G("glVertex", "OpenGL function family", R2+"glVertex.xml", `<p>The family of calls that give one vertex between <code>glBegin</code> and <code>glEnd</code>: <code>glVertex2f</code>, <code>glVertex3f</code>, <code>glVertex4f</code> and variants for other number types. The digit is the number of coordinates, the letter their type. Each vertex takes the current colour and texture coordinate with it.</p>` + OLD);
  G("glTexEnv", "OpenGL function family", R2+"glTexEnv.xml", `<p>The family of calls that set the texture environment, such as <code>glTexEnvi</code> (an integer value) and <code>glTexEnvf</code> (a float). It says how a texture's colour is combined with the colour of what is drawn.</p>` + OLD);
  G("glColor4f", "OpenGL function", R2+"glColor.xml", sig("void glColor4f(GLfloat red, GLfloat green, GLfloat blue, GLfloat alpha)") +
    `<p>Sets the current colour, which the next vertices carry.</p>` + OLD);

  /* constants: value from gl.xml, meaning from the page of the function that takes them */
  const K = (name, value, url, html, old) => G(name, "OpenGL constant", url, `<p><code>#define ${name} ${value}</code></p>` + html + (old ? CORE : ""));
  K("GL_TEXTURE_2D", "0x0DE1", R4+"glBindTexture.xhtml", `<p>The two-dimensional texture target: a texture first bound to it becomes a 2D texture. As a capability for <code>glEnable</code> in old OpenGL, it switches 2D texturing on.</p>`);
  K("GL_RGBA8", "0x8058", R4+"glTexImage2D.xhtml", `<p>An internal format: OpenGL stores each texel as red, green, blue and alpha, 8 bits each.</p>`);
  K("GL_BGRA_EXT", "0x80E1", "https://registry.khronos.org/OpenGL/extensions/EXT/EXT_bgra.txt", `<p>A pixel layout in memory: blue, green, red, alpha, in that order. It comes from the <code>EXT_bgra</code> extension; core OpenGL later took it in as <code>GL_BGRA</code>, with the same value.</p>`);
  K("GL_UNSIGNED_BYTE", "0x1401", R4+"glTexImage2D.xhtml", `<p>Data type of pixel or vertex values in memory: one unsigned byte (0 to 255) per component.</p>`);
  K("GL_UNSIGNED_SHORT", "0x1403", R4+"glTexImage2D.xhtml", `<p>Data type in memory: one unsigned 16-bit integer per component.</p>`);
  K("GL_FLOAT", "0x1406", R4+"glTexImage2D.xhtml", `<p>Data type in memory: one 32-bit float per component.</p>`);
  K("GL_TEXTURE_MIN_FILTER", "0x2801", R4+"glTexParameter.xhtml", `<p>The texture setting for how texels are picked when the texture is drawn smaller than its size.</p>`);
  K("GL_TEXTURE_MAG_FILTER", "0x2800", R4+"glTexParameter.xhtml", `<p>The texture setting for how texels are picked when the texture is drawn larger than its size.</p>`);
  K("GL_NEAREST", "0x2600", R4+"glTexParameter.xhtml", `<p>A filter: take the single texel nearest to the sample point, with no blending between texels.</p>`);
  K("GL_TEXTURE_WRAP_S", "0x2802", R4+"glTexParameter.xhtml", `<p>The texture setting for what happens to the horizontal coordinate <i>s</i> outside 0 to 1.</p>`);
  K("GL_TEXTURE_WRAP_T", "0x2803", R4+"glTexParameter.xhtml", `<p>The texture setting for what happens to the vertical coordinate <i>t</i> outside 0 to 1.</p>`);
  K("GL_CLAMP", "0x2900", R2+"glTexParameter.xml", `<p>A wrap mode: coordinates are clamped to the 0 to 1 range.</p>`, true);
  K("GL_TEXTURE_ENV", "0x2300", R2+"glTexEnv.xml", `<p>The target of <code>glTexEnvi</code> for the texture environment, which says how texture colour and incoming colour are combined.</p>`, true);
  K("GL_TEXTURE_ENV_MODE", "0x2200", R2+"glTexEnv.xml", `<p>The texture-environment setting that picks the combining function, such as <code>GL_MODULATE</code>.</p>`, true);
  K("GL_MODULATE", "0x2100", R2+"glTexEnv.xml", `<p>A texture function: the texture colour is <b>multiplied</b> by the incoming colour (for an RGBA texture, colour and alpha both).</p>`, true);
  K("GL_MODELVIEW", "0x1700", R2+"glMatrixMode.xml", `<p>For <code>glMatrixMode</code>: the modelview matrix, which places what is drawn relative to the eye.</p>`, true);
  K("GL_PROJECTION", "0x1701", R2+"glMatrixMode.xml", `<p>For <code>glMatrixMode</code>: the projection matrix, which maps eye space onto the screen.</p>`, true);
  K("GL_TEXTURE", "0x1702", R2+"glMatrixMode.xml", `<p>For <code>glMatrixMode</code>: the texture matrix, applied to texture coordinates.</p>`);
  K("GL_COLOR_BUFFER_BIT", "0x00004000", R4+"glClear.xhtml", `<p>For <code>glClear</code>: the colour buffers that are enabled for writing.</p>`);
  K("GL_TRIANGLES", "0x0004", R2+"glBegin.xml", `<p>A primitive kind: every three vertices make one separate triangle.</p>`);
  K("GL_QUADS", "0x0007", R2+"glBegin.xml", `<p>A primitive kind for <code>glBegin</code>: every four vertices make a quadrilateral.</p>`, true);
  K("GL_TRIANGLE_STRIP", "0x0005", R2+"glBegin.xml", `<p>A primitive kind: after the first two vertices, each new vertex makes a triangle with the two before it.</p>`);
  K("GL_LEQUAL", "0x0203", R4+"glDepthFunc.xhtml", `<p>A depth test: keep the new fragment if its depth is less than or equal to the stored one.</p>`);
  K("GL_ALWAYS", "0x0207", R4+"glDepthFunc.xhtml", `<p>A depth test: always keep the new fragment.</p>`);
  K("GL_TRUE", "1", SPEC, `<p>The boolean true value of OpenGL.</p>`);

  /* GLSL, the language of the shaders (inside the C++ raw strings). Stored under "GLSL.name" so they
     never stand for a C name of the same spelling. Checked against the GLSL 1.30 specification
     (the version the day 369 shaders ask for) and the Khronos reference pages. */
  const GLSL = "https://registry.khronos.org/OpenGL/specs/gl/GLSLangSpec.1.30.pdf#page=";
  const S = (name, kind, url, html, link) => { D["GLSL."+name] = {kind, label:name, prose:true, versions:[{day:0,
    doc: html + `<p><a class="iguide" href="${url}" target="_blank" rel="noopener">${link || "GLSL 1.30 specification ↗"}</a></p>`}]}; };
  const DEP = `<p>The 1.30 specification marks it <b>deprecated</b>.</p>`;
  S("#version", "GLSL directive", GLSL+"18", `<p>Says which version of the shading language the shader is written in: <code>130</code> means version 1.30. It must come before anything else in the shader except comments and white space.</p>`);
  S("uniform", "GLSL qualifier", GLSL+"35", `<p>A value that does not change across the primitive being drawn. Uniforms link the shader with OpenGL and the application, which sets them from outside.</p>`);
  S("in", "GLSL qualifier", GLSL+"37", `<p>An input from the previous stage, copied in when the shader starts; the shader cannot write to it. A vertex shader's inputs are per-vertex data; a fragment shader's inputs are per-fragment values, usually interpolated from the vertex shader's outputs.</p>`);
  S("out", "GLSL qualifier", GLSL+"35", `<p>An output to the next stage, copied out. A vertex shader's outputs are interpolated across the primitive and reach the fragment shader's <code>in</code> variables; a fragment shader's outputs are its per-fragment results, such as the colour.</p>`);
  S("smooth", "GLSL qualifier", GLSL+"35", `<p>An interpolation qualifier for vertex shader outputs and fragment shader inputs: the value is interpolated across the primitive with perspective correction. The alternatives are <code>flat</code> (no interpolation) and <code>noperspective</code> (linear).</p>`);
  S("vec2", "GLSL type", GLSL+"24", `<p>A vector of two floats. Its components are read as <code>.x .y</code> (or <code>.r .g</code>, <code>.s .t</code>).</p>`);
  S("vec4", "GLSL type", GLSL+"24", `<p>A vector of four floats. Its components are read as <code>.x .y .z .w</code> (or <code>.r .g .b .a</code>, <code>.s .t .p .q</code>). Written as a call, <code>vec4(…)</code> builds one from the values given.</p>`);
  S("mat4x4", "GLSL type", GLSL+"25", `<p>A matrix of floats with 4 columns and 4 rows; the same type as <code>mat4</code>. <code>matrix * vector</code> transforms the vector.</p>`);
  S("sampler2D", "GLSL type", GLSL+"25", `<p>A handle for reading a 2D texture. It is declared <code>uniform</code>, set from the application, and used with lookup functions such as <code>texture</code>.</p>`);
  S("main", "GLSL function", GLSL+"61", `<p>The entry point of a shader executable. Of the shaders linked together into one executable, one must contain <code>main</code>. It takes no arguments, returns no value and is declared <code>void</code>.</p>`);
  S("gl_Position", "GLSL built-in output", "https://registry.khronos.org/OpenGL-Refpages/gl4/html/gl_Position.xhtml", `<p><code>out vec4 gl_Position</code>. The vertex shader writes the vertex's position here, in homogeneous coordinates. OpenGL uses it after the vertex shader for primitive assembly, clipping and culling. If the shader does not write it, the value is undefined.</p>`, "Khronos reference ↗");
  S("gl_Vertex", "GLSL built-in input", GLSL+"68", `<p><code>in vec4 gl_Vertex</code>. In a vertex shader: the vertex position from the old OpenGL vertex state, as given for example with <code>glVertex</code>.</p>` + DEP);
  S("gl_MultiTexCoord0", "GLSL built-in input", GLSL+"68", `<p><code>in vec4 gl_MultiTexCoord0</code>. In a vertex shader: texture coordinate set 0 from the old OpenGL vertex state, as given for example with <code>glTexCoord</code>.</p>` + DEP);
  S("gl_Color", "GLSL built-in input", GLSL+"68", `<p><code>in vec4 gl_Color</code>. In a vertex shader: the vertex colour from the old OpenGL vertex state, as given for example with <code>glColor</code>.</p>` + DEP);
  S("texture", "GLSL function", "https://registry.khronos.org/OpenGL-Refpages/gl4/html/texture.xhtml", `<p><code>vec4 texture(sampler2D sampler, vec2 P)</code>. Reads the texture behind <code>sampler</code> at texture coordinate <code>P</code> and returns the filtered colour. Available from GLSL 1.30.</p>`, "Khronos reference ↗");
  S("swizzle", "GLSL vector components", GLSL+"50", `<p>After a dot, letters pick components of a vector by name: <code>x y z w</code> for positions, <code>r g b a</code> for colours, <code>s t p q</code> for texture coordinates. Several letters give a vector of those components, so <code>.xyz</code> of a <code>vec4</code> is a vector of its first three components.</p>`);
  S("texelFetch", "GLSL function", "https://registry.khronos.org/OpenGL-Refpages/gl4/html/texelFetch.xhtml", `<p><code>gvec4 texelFetch(gsampler2D sampler, ivec2 P, int lod)</code>. Reads one texel at integer coordinates, with no filtering. For a multisample texture the last argument picks the sample.</p>`);
  S("gl_FragCoord", "GLSL built-in input", "https://registry.khronos.org/OpenGL-Refpages/gl4/html/gl_FragCoord.xhtml", `<p><code>in vec4 gl_FragCoord</code>. In a fragment shader: the position of the pixel being shaded, in window coordinates.</p>`);
  S("gl_FragDepth", "GLSL built-in output", "https://registry.khronos.org/OpenGL-Refpages/gl4/html/gl_FragDepth.xhtml", `<p><code>out float gl_FragDepth</code>. A fragment shader can write it to set the pixel's depth itself, in place of the depth that came from rasterization.</p>`);
  G("glDrawElements", "OpenGL function", R4+"glDrawElements.xhtml", sig("void glDrawElements(GLenum mode, GLsizei count, GLenum type, const void *indices)") + `<p>Draws primitives whose vertices are picked by a list of indices; <code>count</code> is the number of indices.</p>`);
  G("glDrawElementsBaseVertex", "OpenGL function", R4+"glDrawElementsBaseVertex.xhtml", sig("void glDrawElementsBaseVertex(GLenum mode, GLsizei count, GLenum type, const void *indices, GLint basevertex)") + `<p>Like <code>glDrawElements</code>, but adds <code>basevertex</code> to every index before fetching the vertex.</p>`);

  /* names that appear in the excerpts and inside the boxes */
  G("GLvoid", "OpenGL type", SPEC, `<p>Another name for <code>void</code> in the OpenGL headers (<code>typedef void GLvoid</code>). The registry notes that it is not an actual OpenGL type.</p>`);
  G("GLfloat", "OpenGL type", SPEC, `<p>A 32-bit floating-point number.</p>`);
  G("GLboolean", "OpenGL type", SPEC, `<p>A true or false value: <code>GL_TRUE</code> or <code>GL_FALSE</code> (<code>typedef unsigned char GLboolean</code>).</p>`);
  G("GLbitfield", "OpenGL type", SPEC, `<p>An unsigned 32-bit integer whose bits are separate flags (<code>typedef unsigned int GLbitfield</code>).</p>`);
  G("GL_FALSE", "OpenGL constant", SPEC, `<p>False, for <code>GLboolean</code> parameters. Value <code>0</code>.</p>`);
  G("GL_NO_ERROR", "OpenGL constant", R4+"glGetError.xhtml", `<p>What <code>glGetError</code> returns when no error has been recorded since its last call. Value <code>0</code>.</p>`);
  G("glLoadMatrixf", "OpenGL function", R2+"glLoadMatrix.xml", sig("void glLoadMatrixf(const GLfloat *m)") +
    `<p>Replaces the current matrix with the 16 floats at <code>m</code>, read <b>column by column</b>. Which matrix is current was chosen with <code>glMatrixMode</code>.</p>` + OLD);
  G("glColor4fv", "OpenGL function", R2+"glColor.xml", sig("void glColor4fv(const GLfloat *v)") +
    `<p>Sets the current colour from an array of four floats: red, green, blue, alpha. The same as <code>glColor4f</code>, with a pointer in place of four arguments.</p>` + OLD);
  G("glVertex3fv", "OpenGL function", R2+"glVertex.xml", sig("void glVertex3fv(const GLfloat *v)") +
    `<p>Gives one vertex between <code>glBegin</code> and <code>glEnd</code>, from an array of three floats: x, y, z.</p>` + OLD);
  G("glDepthMask", "OpenGL function", R4+"glDepthMask.xhtml", sig("void glDepthMask(GLboolean flag)") +
    `<p>Switches writing to the depth buffer on or off. It is on at the start.</p>`);
  G("glColorMask", "OpenGL function", R4+"glColorMask.xhtml", sig("void glColorMask(GLboolean red, GLboolean green, GLboolean blue, GLboolean alpha)") +
    `<p>Says for each colour component whether it may be written to the framebuffer. All four are on at the start.</p>`);
  G("glAlphaFunc", "OpenGL function", R2+"glAlphaFunc.xml", sig("void glAlphaFunc(GLenum func, GLclampf ref)") +
    `<p>Sets the comparison of the alpha test: a fragment is discarded unless its alpha value compares with <code>ref</code> as <code>func</code> asks. It has an effect only while <code>GL_ALPHA_TEST</code> is enabled.</p>` + OLD);
  G("GL_ALPHA_TEST", "OpenGL constant", R2+"glEnable.xml", `<p>Given to <code>glEnable</code>: fragments are tested by their alpha value, as set with <code>glAlphaFunc</code>. Value <code>0x0BC0</code>.</p>` + CORE);
  G("GL_GREATER", "OpenGL constant", R4+"glDepthFunc.xhtml", `<p>A comparison: passes if the incoming value is greater than the value it is compared with. Value <code>0x0204</code>.</p>`);
  G("GL_DEPTH_TEST", "OpenGL constant", R4+"glEnable.xhtml", `<p>Given to <code>glEnable</code>: each fragment's depth is compared with the depth buffer, and the buffer is updated. Value <code>0x0B71</code>.</p>`);
  G("GL_SCISSOR_TEST", "OpenGL constant", R4+"glEnable.xhtml", `<p>Given to <code>glEnable</code>: fragments outside the rectangle set with <code>glScissor</code> are discarded. Value <code>0x0C11</code>.</p>`);
  G("GL_BLEND", "OpenGL constant", R4+"glEnable.xhtml", `<p>Given to <code>glEnable</code>: the new colour is combined with the colour already in the framebuffer, as set with <code>glBlendFunc</code>. Value <code>0x0BE2</code>.</p>`);
  G("glBlendFunc", "OpenGL function", R4+"glBlendFunc.xhtml", sig("void glBlendFunc(GLenum sfactor, GLenum dfactor)") +
    `<p>Sets how blending weighs the two colours: the new one is multiplied by <code>sfactor</code>, the one already in the framebuffer by <code>dfactor</code>. By default the two products are added.</p>`);
  G("GL_ONE", "OpenGL constant", R4+"glBlendFunc.xhtml", `<p>A blend factor: multiply by 1, so the colour is used as it is. Value <code>1</code>.</p>`);
  G("GL_ONE_MINUS_SRC_ALPHA", "OpenGL constant", R4+"glBlendFunc.xhtml", `<p>A blend factor: multiply by 1 minus the alpha of the new colour. Value <code>0x0303</code>.</p>`);
  G("glGenTextures", "OpenGL function", R4+"glGenTextures.xhtml", sig("void glGenTextures(GLsizei n, GLuint *textures)") +
    `<p>Writes <code>n</code> unused texture numbers to <code>textures</code>. A number gets its kind of texture when it is first bound with <code>glBindTexture</code>.</p>`);
  G("GL_LINEAR", "OpenGL constant", R4+"glTexParameter.xhtml", `<p>A texture filter: the result is the weighted average of the texels closest to the sampled point. Value <code>0x2601</code>.</p>`);
  G("glFlush", "OpenGL function", R4+"glFlush.xhtml", sig("void glFlush(void)") +
    `<p>Empties OpenGL's command buffers, so that the commands given so far will finish in finite time. It does not wait for them.</p>`);
  G("glGetIntegerv", "OpenGL function", R4+"glGet.xhtml", sig("void glGetIntegerv(GLenum pname, GLint *data)") +
    `<p>Writes the value or values of the setting named by <code>pname</code> to <code>data</code>, as integers.</p>`);
  G("glGetString", "OpenGL function", R4+"glGetString.xhtml", sig("const GLubyte *glGetString(GLenum name)") +
    `<p>Returns a text that describes the OpenGL in use, such as its vendor or version.</p>`);
  G("GL_VENDOR", "OpenGL constant", R4+"glGetString.xhtml", `<p>Given to <code>glGetString</code>: the company responsible for this OpenGL implementation. Value <code>0x1F00</code>.</p>`);
  G("GL_RENDERER", "OpenGL constant", R4+"glGetString.xhtml", `<p>Given to <code>glGetString</code>: the name of the renderer, typically specific to the hardware. Value <code>0x1F01</code>.</p>`);
  G("GL_VERSION", "OpenGL constant", R4+"glGetString.xhtml", `<p>Given to <code>glGetString</code>: the version or release number. Value <code>0x1F02</code>.</p>`);
  G("GL_EXTENSIONS", "OpenGL constant", R4+"glGetString.xhtml", `<p>Asks for the supported extensions: <code>glGetStringi</code> returns them one at a time. The older <code>glGetString</code> returned them all in one text, separated by spaces. Value <code>0x1F03</code>.</p>`);
  const KR = "Khronos reference ↗", G15 = "https://registry.khronos.org/OpenGL/specs/gl/GLSLangSpec.1.50.pdf#page=";
  S("vec3", "GLSL type", GLSL+"24", `<p>A vector of three floats. Its components are read as <code>.x .y .z</code> (or <code>.r .g .b</code>). Written as a call, <code>vec3(…)</code> builds one from the values given.</p>`);
  S("ivec2", "GLSL type", GLSL+"24", `<p>A vector of two signed integers. Written as a call, <code>ivec2(…)</code> builds one from the values given.</p>`);
  S("ivec3", "GLSL type", GLSL+"24", `<p>A vector of three signed integers. Written as a call, <code>ivec3(…)</code> builds one from the values given.</p>`);
  S("sampler1D", "GLSL type", GLSL+"25", `<p>A handle for reading a 1D texture.</p>`);
  S("sampler3D", "GLSL type", GLSL+"25", `<p>A handle for reading a 3D texture.</p>`);
  S("usampler3D", "GLSL type", GLSL+"26", `<p>A handle for reading a 3D texture that holds unsigned integers.</p>`);
  S("sampler2DArray", "GLSL type", GLSL+"25", `<p>A handle for reading a 2D array texture.</p>`);
  S("sampler2DMS", "GLSL type", G15+"24", `<p>A handle for reading a 2D multisample texture. Listed in the GLSL 1.50 specification, not in 1.30.</p>`, "GLSL 1.50 specification ↗");
  S("flat", "GLSL qualifier", GLSL+"35", `<p>An interpolation qualifier: the value is passed on without interpolation.</p>`);
  S("discard", "GLSL keyword", "https://registry.khronos.org/OpenGL/specs/gl/GLSLangSpec.1.30.pdf", `<p>Only in fragment shaders: ends the work on this fragment. Nothing is written to any buffer for it.</p>`);
  const M = (name, sg, html) => S(name, "GLSL function", R4+name+".xhtml", sig(sg) + html + (/genType/.test(sg) ? `<p><code>genType</code> stands for <code>float</code>, <code>vec2</code>, <code>vec3</code> or <code>vec4</code>.</p>` : ""), KR);
  M("clamp", "genType clamp(genType x, genType minVal, genType maxVal)", `<p>Limits <code>x</code> to the range from <code>minVal</code> to <code>maxVal</code>.</p>`);
  M("dot", "float dot(genType x, genType y)", `<p>The dot product: the components are multiplied in pairs and the products added.</p>`);
  M("mix", "genType mix(genType x, genType y, genType a)", `<p>Linear interpolation: <code>x</code> × (1 − <code>a</code>) + <code>y</code> × <code>a</code>.</p>`);
  M("sqrt", "genType sqrt(genType x)", `<p>The square root. Undefined for <code>x</code> below 0.</p>`);
  M("abs", "genType abs(genType x)", `<p>The absolute value.</p>`);
  M("normalize", "genType normalize(genType v)", `<p>The vector with the same direction as <code>v</code> and length 1.</p>`);
  M("length", "float length(genType x)", `<p>The length of the vector.</p>`);
  M("floor", "genType floor(genType x)", `<p>The nearest whole number less than or equal to <code>x</code>.</p>`);
  M("min", "genType min(genType x, genType y)", `<p>The smaller of the two values.</p>`);
  M("max", "genType max(genType x, genType y)", `<p>The larger of the two values.</p>`);
})();
