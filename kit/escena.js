// Portada en WebGL: el mismo paisaje que el SVG, más gotas de cristal que caen de la isla y refractan el titular.
// El <h1> sigue en el DOM: se copia a una textura y solo se vuelve transparente cuando esto funciona.
const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS = `precision highp float;
uniform vec2 R,S;uniform float T,Y,X;uniform vec3 C[8],K;uniform vec3 G[6];uniform sampler2D Q;
float h(float x,float b,float a,float f,float p){return b+a*sin(x*f+p)+a*.4*sin(x*f*2.3+p*1.7);}
vec3 capa(vec3 c,vec3 l,float y,float t,float k){float m=smoothstep(k,-k,y-t);return mix(c,l+.05*smoothstep(-.10,0.,y-t),m);}
vec3 cielo(vec2 p){float k=.75/R.y,d=length(p-S);vec3 c=C[0];
 c=mix(c,C[1],smoothstep(k,-k,d-.62-.008*sin(T*.7)));c=mix(c,C[2],smoothstep(k,-k,d-.5-.008*sin(T*.7+.8)));c=mix(c,C[3],smoothstep(k,-k,d-.385-.008*sin(T*.7+1.6)));c=mix(c,C[4],smoothstep(k,-k,d-.28));
 c=capa(c,C[5],p.y,h(p.x+T*.006,.30-Y*.05,.045,2.1,.6),k);c=capa(c,C[6],p.y,h(p.x-T*.01,.21-Y*.02,.05,1.7,2.4),k);
 float m=h(p.x+T*.016,.12,.035,2.6,4.1);c=capa(c,C[7],p.y,m,k);
 return c;}
vec3 todo(vec2 p){vec3 c=cielo(p);vec2 u=vec2((p.x*R.y+R.x*.5)/R.x,p.y);float t=texture2D(Q,vec2(u.x,1.-u.y)).a;return mix(c,K,t);}
void main(){vec2 p=(gl_FragCoord.xy-vec2(R.x*.5,0.))/R.y;float f=0.,w=0.;vec2 v=vec2(0.);
 for(int i=0;i<6;i++){vec2 d=p-G[i].xy;float q=G[i].z*G[i].z/(dot(d,d)+1e-5);f+=q;float z=q*q;v+=d*z;w+=z;}
 v/=max(w,1e-6);float e=1./sqrt(max(f,1e-4));vec3 c;
 if(e<1.){float a=smoothstep(.62,1.,e),z=.30*(1.-e*e)-1.5*a*a;vec2 q=-v*z;
  c=vec3(todo(p+q*.94).r,todo(p+q).g,todo(p+q*1.06).b);
  vec2 n=normalize(v+1e-5);float l=dot(n,normalize(vec2(-.5,.85))),r=smoothstep(.80,.985,e)*smoothstep(1.,.985,e);
  c=mix(c,vec3(1.),.05+.62*r*pow(abs(l),2.));c+=.75*smoothstep(.10,.0,length(v/max(length(v),1e-4)*e-vec2(-.42,.60))-.03)*.55;c*=1.-.10*a*step(l,0.);
  float s=smoothstep(1.,1.-2.2/R.y/max(length(v),.01),e);c=mix(todo(p),c,s);
 }else{c=todo(p);c*=1.-.13*smoothstep(1.34,1.,e)*step(.0,X);}
 gl_FragColor=vec4(c,1.);}`;
const color = (s) => { const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); c.fillStyle = s; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; };

export async function monta(caja) {
  const forzado = new URLSearchParams(location.search).has("gl"), lienzo = document.createElement("canvas"); lienzo.setAttribute("aria-hidden", "true");
  const gl = lienzo.getContext("webgl", { alpha: false, antialias: false, failIfMajorPerformanceCaveat: !forzado, powerPreference: "low-power" }); if (!gl) return;
  // Sin GPU real el cristal se pintaría con la CPU: mejor el paisaje quieto
  const info = gl.getExtension("WEBGL_debug_renderer_info"); if (!forzado && info && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) return;
  const titular = caja.querySelector("h1"); await document.fonts.ready;
  const prog = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(prog, x); }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (forzado) console.error(gl.getProgramInfoLog(prog), gl.getAttachedShaders(prog).map((x) => gl.getShaderInfoLog(x))); return; }
  gl.useProgram(prog); const U = (n) => gl.getUniformLocation(prog, n), u = { R: U("R"), S: U("S"), T: U("T"), Y: U("Y"), X: U("X"), C: U("C[0]"), K: U("K"), G: U("G[0]") };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  let W = 0, H = 0, dpr = 1, tope = 1.75, colores = new Float32Array(24), meta = null, tinta = [0, 0, 0];
  const nombres = ["cielo", "aro3", "aro2", "aro1", "sol", "l1", "l2", "l3"];
  const lee = () => { const p = document.createElement("i"); caja.append(p); const c = (n) => { p.style.color = `var(--${n})`; return color(getComputedStyle(p).color); }; meta = new Float32Array(nombres.flatMap(c)); tinta = c("tinta"); p.remove(); };
  // Letra a letra, donde el navegador la ha puesto: así el lienzo respeta interletraje y saltos de línea
  const escribe = () => {
    const t = document.createElement("canvas"); t.width = lienzo.width; t.height = lienzo.height; const c = t.getContext("2d"), s = getComputedStyle(titular), b = caja.getBoundingClientRect(); c.scale(dpr, dpr);
    const anchos = [[75, "condensed"], [87.5, "semi-condensed"], [100, "normal"], [112.5, "semi-expanded"], [125, "expanded"]], w = parseFloat(s.fontStretch), cerca = anchos.reduce((x, y) => (Math.abs(y[0] - w) < Math.abs(x[0] - w) ? y : x))[1];
    c.font = `${s.fontWeight} ${cerca} ${s.fontSize} Mona`; const m = c.measureText("H"), alto = m.fontBoundingBoxAscent, r = document.createRange(), it = document.createTreeWalker(titular, NodeFilter.SHOW_TEXT);
    for (let n; (n = it.nextNode()); ) for (let i = 0; i < n.length; i++) { if (!n.data[i].trim()) continue; r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getBoundingClientRect(), centro = q.top + (q.height - (alto + m.fontBoundingBoxDescent)) / 2; c.fillText(n.data[i], q.left - b.left, centro - b.top + alto); }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t);
  };
  const mide = () => { const b = caja.getBoundingClientRect(); W = b.width; H = b.height; dpr = Math.min(devicePixelRatio || 1, tope); lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.uniform2f(u.R, lienzo.width, lienzo.height); escribe(); };
  caja.querySelector(".paisaje").after(lienzo); lee(); colores.set(meta); mide();

  // Gotas: nacen tras la isla, caen con muelle a su sitio y derivan; la última sigue al puntero
  const G = Array.from({ length: 6 }, (_, i) => ({ x: (i - 2) * 0.012, y: 1.03, vx: 0, vy: 0, r: 0 })), raton = { x: 0, y: 0, si: false };
  const sitios = () => { const b = caja.getBoundingClientRect(), t = titular.getBoundingClientRect(), y = 1 - (t.top - b.top + t.height / 2) / H, an = Math.min((t.width / 2) / H, W / H / 2 - 0.08), f = Math.min(1, innerHeight / H), g = Math.min(1, W / 900) * f; return [[-an * 0.72, y + 0.05 * f, 0.095 * g], [an * 0.16, y - 0.06 * f, 0.12 * g], [an * 0.80, y + 0.07 * f, 0.082 * g], [-an * 0.22, y + 0.10 * f, 0.05 * g], [an * 0.52, y - 0.11 * f, 0.045 * g]]; };
  let S = sitios();
  caja.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const b = caja.getBoundingClientRect(); raton.x = (e.clientX - b.left - W / 2) / H; raton.y = 1 - (e.clientY - b.top) / H; raton.si = true; }); caja.addEventListener("pointerleave", () => (raton.si = false));
  const arr = new Float32Array(18); let t0 = performance.now(), ant = t0, vivo = false, cuadros = 0, lento = 0, pide = 0;
  const pinta = (ya) => {
    pide = 0; const t = (ya - t0) / 1000, dt = Math.min((ya - ant) / 1000, 0.033), bruto = ya - ant; ant = ya; const s = Math.min(1, Math.max(0, scrollY / H));
    G.forEach((g, i) => { const n = t - 0.12 * i; let px, py, r; if (i === 5) { px = raton.si ? raton.x : g.x; py = raton.si ? raton.y : g.y; r = raton.si ? 0.075 * Math.min(1, W / 900) * Math.min(1, innerHeight / H) : 0; } else { const q = S[i]; px = q[0] + 0.035 * Math.sin(t * 0.43 + i * 2.1); py = q[1] + 0.028 * Math.sin(t * 0.61 + i * 1.3) - s * (0.5 + 0.12 * i); r = q[2]; }
      if (n < 0) return; const k = i === 5 ? 70 : 15, c = i === 5 ? 13 : 4.6; g.vx += (k * (px - g.x) - c * g.vx) * dt; g.vy += (k * (py - g.y) - c * g.vy) * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.r += (r - g.r) * Math.min(1, dt * 3.2); });
    G.forEach((g, i) => arr.set([g.x, g.y, g.r], i * 3)); for (let i = 0; i < 24; i++) colores[i] += (meta[i] - colores[i]) * Math.min(1, dt * 4.5);
    gl.uniform1f(u.T, t); gl.uniform1f(u.Y, s); gl.uniform1f(u.X, 1); gl.uniform2f(u.S, 0, 0.60 - s * 0.42); gl.uniform3fv(u.C, colores); gl.uniform3fv(u.K, tinta); gl.uniform3fv(u.G, arr); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (++cuadros === 2) document.documentElement.classList.add("con-gl");
    if (!forzado && cuadros > 12 && cuadros < 90 && bruto > 34 && bruto < 250 && ++lento > 22) { if (tope > 1) { tope = 1; lento = 0; cuadros = 13; mide(); } else { document.documentElement.classList.remove("con-gl"); lienzo.remove(); return; } }
    if (vivo) pide = requestAnimationFrame(pinta);
  };
  const sigue = (si) => { vivo = si; if (si && !pide) { ant = performance.now(); pide = requestAnimationFrame(pinta); } };
  new IntersectionObserver(([x]) => sigue(x.isIntersecting && !document.hidden)).observe(caja); document.addEventListener("visibilitychange", () => sigue(!document.hidden && scrollY < H));
  addEventListener("tema", () => requestAnimationFrame(lee)); new ResizeObserver(() => { mide(); S = sitios(); }).observe(caja);
  lienzo.addEventListener("webglcontextlost", () => { vivo = false; document.documentElement.classList.remove("con-gl"); lienzo.remove(); });
}
