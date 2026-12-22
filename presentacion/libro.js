/* El libro de la portada: un celular apoyado en el escritorio de la guardia que se abre y se hojea.

   El escritorio, el teléfono y la luz son fotos dibujadas con el motor del reel (tools/presentacion/hornear.py). Acá, en
   WebGL, se apoyan encima las páginas: cada hoja se dobla con la misma cuenta que en el reel, recibe la luz medida en las
   fotos y tira su sombra. Los fondos vienen en luz lineal (raíz cuarta) para poder sumar la luna y la lámpara. */

const N = 27, F = 9, PW = 390, PH = 844;                     // columnas y filas de cada hoja, ancho y alto en unidades de escena
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const suave = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const io = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const paso = u => clamp(.55 * Math.pow(u, 1.7) + .45 * u * u * (3 - 2 * u));

const COMUN = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec4 uV; uniform vec2 uRes; uniform sampler2D uA, uB, uC, uS; uniform vec4 uCrop; uniform vec3 uEsc; uniform float uLuz, uApoya, uT;
uniform mat3 uPiso, uMesa; uniform vec3 uVib;
float redondo(vec2 p){ vec2 q = abs(p) - vec2(205., 432.) + 64.; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 64.; }
vec2 pixel(){ vec2 n = gl_FragCoord.xy / uRes * 2. - 1.; return vec2(n.x / uV.z + uV.x, -n.y / uV.w + uV.y); }
float sombra(vec2 px){ vec3 h = uPiso * vec3(px, 1.); vec2 p = h.xy / h.z; vec2 u = (p - vec2(-1100., -1000.)) / vec2(1500., 1700.); return u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. ? 0. : min(1., texture(uS, u).r); }
vec3 fondo(vec2 px, float apoya){
  if (uVib.z > 0.) { vec3 h = uMesa * vec3(px, 1.); px -= uVib.xy * (1. - smoothstep(0., 46., redondo(h.xy / h.z))); }
  vec2 u = (px - uCrop.xy) / uCrop.zw; vec3 a = texture(uA, u).rgb; a *= a; vec3 l = a * a * uEsc.x;
  if (uLuz > 0.) { vec3 b = texture(uB, u).rgb, c = texture(uC, u).rgb; b *= b; c *= c; l = mix(l, mix(b * b * uEsc.y, c * c * uEsc.z, apoya), uLuz); }
  vec2 e = smoothstep(vec2(0.), vec2(.13, .03), u) * smoothstep(vec2(0.), vec2(.05, .03), 1. - u);           // la foto se apaga antes del borde
  return l * e.x * e.y * (1. - .74 * uLuz * sombra(px));
}
vec3 revela(vec3 c){          // el mismo revelado del reel: conserva el color y acuesta las luces altas
  float mn = min(c.r, min(c.g, c.b)), o = mn < .08 ? mn - 6.25 * mn * mn : .04; c -= o; float pk = max(c.r, max(c.g, c.b));
  if (pk > .76) { float d = .24, np = 1. - d * d / (pk + d - .76), g = 1. - 1. / (.15 * (pk - np) + 1.); c = mix(c * np / pk, vec3(np), g); }
  float y = dot(c, vec3(.3, .6, .1)); c = mix(vec3(y), c, smoothstep(0., .006, y) * .7 + .3);               // en lo casi negro, menos color
  c = mix(12.92 * c, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c));
  float r = fract(sin(dot(gl_FragCoord.xy + uT, vec2(12.9898, 78.233))) * 43758.5453); return c + (r - .5) / 170.;
}
`;
const V_FONDO = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, .9999, 1.); }`;
const F_FONDO = COMUN + `out vec4 o; void main(){ o = vec4(revela(fondo(pixel(), uApoya)), 1.); }`;
const V_HOJA = `#version 300 es
in vec3 p; in vec3 n; in vec2 uv; in vec2 fin; uniform vec4 m0, m1, m2, uV; uniform vec3 uVib; out vec3 vN, vP; out vec2 vU, vFin;
void main(){ vec4 q = vec4(p, 1.); float w = dot(m2, q); vec2 a = vec2(dot(m0, q), dot(m1, q)) + uVib.xy * w;
  gl_Position = vec4((a.x - uV.x * w) * uV.z, -(a.y - uV.y * w) * uV.w, ((w - 1000.) / 1500. - 1.) * w, w); vN = n; vP = p; vU = uv; vFin = fin; }`;
const F_HOJA = COMUN + `in vec3 vN, vP; in vec2 vU, vFin; uniform sampler2D uF, uD; uniform int uModo; uniform vec3 uOjo; uniform float uBrillo; out vec4 o;
float caja(vec3 d, float az, float el, float w, float h, float s){ float a = degrees(atan(d.y, d.x)) - az; a -= 360. * floor((a + 180.) / 360.); float e = degrees(asin(clamp(d.z, -1., 1.))) - el;
  return (1. - smoothstep(w - s, w + s, abs(a))) * (1. - smoothstep(h - s, h + s, abs(e))); }
void main(){
  vec3 l, frente = texture(uF, vU).rgb, dorso = texture(uD, vec2(1. - vU.x, vU.y)).rgb;                       // fuera de los «if»: ahí adentro algunos teléfonos eligen mal el tamaño
  if (uModo == 0) l = frente * uBrillo + fondo(pixel(), uApoya);                                               // la pantalla, apoyada
  else if (uModo == 1) l = dorso * fondo(pixel(), 1.) / .8;                                                    // la página de papel, apoyada
  else {
    vec3 n = normalize(vN), v = normalize(uOjo - vP); 
    if (dot(n, v) > 0.) {                                                                                     // en el aire, del lado de la pantalla
      vec3 r = reflect(-v, n); float q = 1. - dot(n, v), f = .045 + .955 * q * q * q * q * q;
      vec3 e = vec3(.004, .005, .008) + caja(r, 118., 34., 30., 16., 9.) * vec3(.62, .74, 1.02) + caja(r, -52., 24., 8., 30., 5.) * vec3(.95, .62, .42) + caja(r, 20., 62., 13., 13., 8.) * vec3(.4, .36, .32);
      l = frente * uBrillo * mix(.72, 1., dot(n, v)) + f * e * 1.3;
    } else {                                                                                                  // del lado del papel: la luz medida donde va a apoyar, según cómo mira a la lámpara
      n = -n; vec3 L = normalize(vec3(-560., 620., 1250.) - vP); float k = mix(.26 + .74 * max(0., dot(n, L)) / .89, 1., uBrillo);
      vec3 b = texture(uC, (vFin - uCrop.xy) / uCrop.zw).rgb; b *= b; l = dorso * b * b * uEsc.z / .8 * k * mix(.12, 1., uLuz);
    }
  }
  o = vec4(revela(l), 1.);
}`;
const V_SOMBRA = `#version 300 es
in vec3 p; uniform vec3 uL; void main(){ float t = (uL.z + 40.) / (uL.z - p.z); vec2 s = uL.xy + (p.xy - uL.xy) * t; gl_Position = vec4((s - vec2(-350., -150.)) / vec2(750., 850.), 0., 1.); }`;
const F_SOMBRA = `#version 300 es
precision mediump float; uniform float uK; out vec4 o; void main(){ o = vec4(uK); }`;

function inversa(a) {      // matriz de 3 × 3 (por filas) → inversa por columnas, como la pide WebGL
  const [b, c, d, e, f, g, h, i, j] = a, k = b * (f * j - g * i) - c * (e * j - g * h) + d * (e * i - f * h);
  return [f * j - g * i, g * h - e * j, e * i - f * h, d * i - c * j, b * j - d * h, c * h - b * i, c * g - d * f, d * e - b * g, b * f - c * e].map(x => x / k);
}

export function crearLibro(lienzo, { datos, fondo, base, hojas, vista, alCambiar = () => {}, alAbrir = () => {}, quieto = false }) {
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'default' });
  if (!gl) return null;
  const { M, sn, apoyo, hx: HX, pr: PR, tz: TZ, esc } = datos, corte = datos.fondos[fondo];
  const ds = sn.slice(1).map((s, i) => s - sn[i]);

  /* ───── programas ───── */
  const compila = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x);
    }
    ['p', 'n', 'uv', 'fin'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    const u = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < c; i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const pF = compila(V_FONDO, F_FONDO), pH = compila(V_HOJA, F_HOJA), pS = compila(V_SOMBRA, F_SOMBRA);
  const [m0, m1, m2] = [M.slice(0, 4), M.slice(4, 8), M.slice(8, 12)];
  const aPixel = (x, y, z) => { const w = m2[0] * x + m2[1] * y + m2[2] * z + m2[3]; return [(m0[0] * x + m0[1] * y + m0[2] * z + m0[3]) / w, (m1[0] * x + m1[1] * y + m1[2] * z + m1[3]) / w]; };
  const plano = z => inversa([m0, m1, m2].flatMap(r => [r[0], r[1], r[2] * z + r[3]]));      // píxel → punto del plano de altura z
  const ojo = (() => { const [a, b, c] = [m0, m1, m2], q = inversa([...a.slice(0, 3), ...b.slice(0, 3), ...c.slice(0, 3)]), d = [-a[3], -b[3], -c[3]]; return [0, 1, 2].map(i => q[i] * d[0] + q[i + 3] * d[1] + q[i + 6] * d[2]); })();

  /* ───── geometría de una hoja ───── */
  const medio = sn.map(s => { const e = Math.min(s, PW - s); return PH / 2 - (e < PR ? PR - Math.sqrt(PR * PR - (PR - e) ** 2) : 0); });
  const integra = (a, z0) => { const x = [HX], z = [z0]; for (let i = 1; i < N; i++) { const m = (a[i] + a[i - 1]) / 2; x.push(x[i - 1] + Math.cos(m) * ds[i - 1]); z.push(z[i - 1] + Math.sin(m) * ds[i - 1]); } return [x, z]; };
  const pila = integra(apoyo, 0);
  function perfil(p, z0) {
    const e = p * p * (3 - 2 * p), L = p < .5 ? 1.25 * Math.sin(Math.PI * clamp(p * 2)) : -.95 * Math.sin(Math.PI * clamp(p * 2 - 1)), k = suave(.62, 1, p);
    const a = sn.map((s, i) => Math.PI * e + L * Math.pow(s / PW, 1.25) + (apoyo[i] - Math.PI) * k), [x, z] = integra(a, z0);
    for (let i = 0, j = N - 1; i < N; i++) {        // nunca atraviesa la pila ni la mesa
      let piso = z0;
      if (x[i] < HX) { j = 0; while (j < N - 2 && pila[0][j + 1] > x[i]) j++; const u = clamp((pila[0][j] - x[i]) / (pila[0][j] - pila[0][j + 1] || 1)); piso += lerp(pila[1][j], pila[1][j + 1], u); }
      if (z[i] < piso) z[i] = piso;
    }
    return [x, z, a];
  }
  const COL = 10, buf = new Float32Array(N * F * COL), fin = new Float32Array(N * F * 2);
  { const [x, z] = perfil(1, .3); for (let j = 0; j < F; j++) for (let i = 0; i < N; i++) { const y = lerp(-1, 1, j / (F - 1)) * medio[i], q = aPixel(x[i], y, z[i]); fin.set(q, (j * N + i) * 2); } }
  function malla(p, z0, tw = .055) {
    const d = tw * Math.sin(Math.PI * p), a = perfil(clamp(p - d), z0), b = d ? perfil(clamp(p + d), z0) : a;
    for (let j = 0, o = 0; j < F; j++) for (let i = 0; i < N; i++, o += COL) {
      const y = lerp(-1, 1, j / (F - 1)) * medio[i], k = .5 + y / PH, g = lerp(a[2][i], b[2][i], k);
      buf[o] = lerp(a[0][i], b[0][i], k); buf[o + 1] = y; buf[o + 2] = lerp(a[1][i], b[1][i], k); buf[o + 3] = -Math.sin(g); buf[o + 4] = 0; buf[o + 5] = Math.cos(g);
      buf[o + 6] = sn[i] / PW; buf[o + 7] = .5 - y / PH; buf[o + 8] = fin[(j * N + i) * 2]; buf[o + 9] = fin[(j * N + i) * 2 + 1];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.DYNAMIC_DRAW);
  }
  const vb = gl.createBuffer(), ib = gl.createBuffer(), va = gl.createVertexArray(), vf = gl.createVertexArray(), fb = gl.createBuffer(), idx = [];
  for (let j = 0; j < F - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i; idx.push(a, a + 1, a + N, a + N, a + 1, a + N + 1); }
  gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 2, 8]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, COL * 4, o * 4); });
  gl.bindVertexArray(vf); gl.bindBuffer(gl.ARRAY_BUFFER, fb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  /* ───── texturas ───── */
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  function textura(img, srgb = true, mips = true) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    if (img) gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([6, 9, 16, 255]));
    if (mips && img) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips && img ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  const bajar = async url => { const i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async'; i.src = url; await i.decode(); return i; };
  const vacia = textura(null), fondos = { a: vacia, b: vacia, c: vacia }, tex = new Map(); let uso = 0;
  function pide(k, lado) {        // lado 'f': la pantalla · lado 'd': el papel del dorso
    const id = k + lado; let t = tex.get(id);
    if (!t) {
      t = { t: vacia, uso: 0 }; tex.set(id, t); const h = hojas[k], de = h && h[lado]; if (!de) return t;
      t.lista = Promise.resolve(typeof de === 'function' ? de() : bajar(de)).then(img => { if (!muerto) { t.t = textura(img); sucio = true; despierta(); } }).catch(() => {});
      if (tex.size > 26) { const v = [...tex].filter(([, x]) => x.t !== vacia && x.uso < uso - 40).sort((a, b) => a[1].uso - b[1].uso)[0]; if (v) { gl.deleteTexture(v[1].t); tex.delete(v[0]); } }
    }
    t.uso = ++uso; return t;
  }
  const sh = gl.createTexture(), shf = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, sh); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, null);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  gl.bindFramebuffer(gl.FRAMEBUFFER, shf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sh, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const LAMPARAS = Array.from({ length: 12 }, (_, i) => { const r = 170 * Math.sqrt((i + .5) / 12), a = i * 2.39996; return [-560 + r * Math.cos(a), 620 + r * Math.sin(a), 1250]; });

  /* ───── estado ───── */
  let pos = 0, vuelos = [], cola = null, abre = 0, abriendo = null, vib = 0, tVib = 0, sucio = true, rodando = 0, visible = true, muerto = false, cw = 1, ch = 1, uV = [0, 0, 1, 1], tAnt = 0, encuadre = null;
  const uPiso = plano(-40), uMesa = plano(0);

  function mide() {
    const r = lienzo.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5); cw = r.width; ch = r.height;
    const w = Math.round(cw * d), h = Math.round(ch * d); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    encuadre = vista(cw, ch); sucio = true; dibuja(performance.now());
  }
  function camara(k) {
    const { cerrado: a, abierto: b } = encuadre, s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), k)), f = [0, 1].map(i => lerp(a.foco[i], b.foco[i], k)), q = [0, 1].map(i => lerp(a.en[i], b.en[i], k));
    return [f[0] - (q[0] - cw / 2) / s, f[1] - (q[1] - ch / 2) / s, 2 * s / cw, 2 * s / ch];
  }
  const aPantalla = (x, y, z = 0) => { const q = aPixel(x, y, z); return [((q[0] - uV[0]) * uV[2] + 1) / 2 * cw, ((q[1] - uV[1]) * uV[3] + 1) / 2 * ch]; };

  function comunes(P) {
    const u = P.u; gl.useProgram(P.p); gl.uniform4fv(u.uV, uV); gl.uniform2f(u.uRes, lienzo.width, lienzo.height); gl.uniform4fv(u.uCrop, corte); gl.uniform3f(u.uEsc, esc.a, esc.b, esc.c);
    gl.uniform1f(u.uLuz, luz); gl.uniform1f(u.uApoya, apoya); gl.uniform1f(u.uT, 0); gl.uniformMatrix3fv(u.uPiso, false, uPiso); gl.uniformMatrix3fv(u.uMesa, false, uMesa); gl.uniform3f(u.uVib, vx, vy, vib);
    [['uA', fondos.a], ['uB', fondos.b], ['uC', fondos.c], ['uS', sh]].forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[n], i); });
  }
  let luz = 0, apoya = 0, vx = 0, vy = 0;
  function pinta(modo, f, d, brillo) {
    const u = pH.u; gl.uniform1i(u.uModo, modo); gl.uniform1f(u.uBrillo, brillo); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, f); gl.uniform1i(u.uF, 4); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, d); gl.uniform1i(u.uD, 5);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }

  function dibuja(t) {
    if (muerto || !encuadre || gl.isContextLost()) return; sucio = false;
    luz = suave(.12, .86, abre); uV = camara(io(clamp(abre * 1.04)));
    const tapa = vuelos.find(v => v.i === 0); apoya = pos > 0 || !tapa ? (pos > 0 ? 1 : 0) : suave(.86, 1, tapa.p);
    if (vib) { const s = t / 1000; vx = 2.6 * vib * Math.sin(s * 295); vy = 1.4 * vib * Math.sin(s * 333 + 1); } else vx = vy = 0;
    /* sombra de las hojas que están en el aire: doce lámparas corridas hacen la penumbra */
    gl.bindFramebuffer(gl.FRAMEBUFFER, shf); gl.viewport(0, 0, 256, 256); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    if (vuelos.length && luz > .02) {
      gl.useProgram(pS.p); gl.bindVertexArray(va); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(pS.u.uK, 1 / 12);
      for (const v of vuelos) { if (v.p > .985 || v.p < .02) continue; malla(v.p, .5); for (const L of LAMPARAS) { gl.uniform3fv(pS.u.uL, L); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); } }
      gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT);
    comunes(pF); gl.bindVertexArray(vf); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
    comunes(pH); gl.bindVertexArray(va); gl.uniform4fv(pH.u.m0, m0); gl.uniform4fv(pH.u.m1, m1); gl.uniform4fv(pH.u.m2, m2); gl.uniform3fv(pH.u.uOjo, ojo);
    /* izquierda: la última hoja apoyada · derecha: la primera que no voló */
    const ids = vuelos.map(v => v.i), izq = Math.min(pos, ...(ids.length ? ids : [pos])) - 1, der = ids.length ? Math.max(...ids) + 1 : pos;
    if (izq >= 0) { malla(1, .3); pinta(1, vacia, pide(izq, 'd').t, 1); }
    if (der < hojas.length) { malla(0, .3); pinta(0, pide(der, 'f').t, vacia, 1); }
    vuelos.forEach(v => { malla(v.p, .6 + (v.p < .5 ? (ids.length - 1 - ids.indexOf(v.i)) : ids.indexOf(v.i)) * .8, v.i ? .055 : .04); pinta(2, pide(v.i, 'f').t, pide(v.i, 'd').t, v.p < .5 ? 1 : suave(.8, 1, v.p)); });
  }

  /* ───── reloj ───── */
  function cuadro(t) {
    rodando = 0; if (muerto) return; const dt = Math.min(50, t - tAnt || 16); tAnt = t; let sigue = false;
    if (abriendo) { abriendo.t += dt; abre = clamp(abriendo.t / 1500); sucio = true; if (abre < 1) sigue = true; else { abriendo = null; alAbrir(); } }
    for (const v of vuelos) {
      if (v.dedo) continue; v.t += dt; if (v.t < 0) { sigue = true; continue; }
      const u = clamp(v.t / v.dura); v.p = lerp(v.de, v.a, v.i === 0 && v.a ? .7 * Math.pow(u, 2.1) + .3 * u * u * (3 - 2 * u) : v.libre ? 1 - Math.pow(1 - u, 3) : v.a > v.de ? paso(u) : 1 - paso(1 - u)); sucio = true; if (u < 1) sigue = true; else v.fin = true;
    }
    if (vuelos.some(v => v.fin)) {
      for (const v of vuelos.filter(v => v.fin)) pos = v.a ? Math.max(pos, v.i + 1) : Math.min(pos, v.i);
      vuelos = vuelos.filter(v => !v.fin); avisa();
    }
    if (cola !== null && !vuelos.length && !abriendo) { const k = cola; cola = null; irA(k); }          // el señalador que se tocó mientras pasaba una hoja
    if (tVib && !abriendo && !abre) { const s = (t - tVib) % 2600; const on = suave(0, 30, s) * (1 - suave(410, 460, s)) + suave(700, 730, s) * (1 - suave(960, 1010, s)); if (on || vib) sucio = true; vib = on; sigue = true; } else if (vib) { vib = 0; sucio = true; }
    if (sucio) dibuja(t); if (sigue && visible) despierta();
  }
  function despierta() { if (!rodando && !muerto) { rodando = requestAnimationFrame(cuadro); } }
  let avisado = -1; function avisa() { const k = destino(); if (k !== avisado) { avisado = k; alCambiar(k); } [k + 1, k + 2].forEach(i => { if (hojas[i]) { pide(i, 'f'); pide(i - 1, 'd'); } }); }
  const destino = () => vuelos.length ? (vuelos[vuelos.length - 1].a ? Math.max(...vuelos.map(v => v.i)) + 1 : Math.min(...vuelos.map(v => v.i))) : pos;

  function pasa(dir, dura = 820, demora = 0) {
    const k = destino(), i = dir > 0 ? k : k - 1; if (i < 0 || i >= hojas.length - 1 || (dir < 0 && i < 1)) return false;
    if (vuelos.length && (vuelos[0].a ? 1 : -1) !== dir) return false;       // no se cruzan hojas de ida y de vuelta
    if (quieto) { pos = dir > 0 ? i + 1 : i; if (dir > 0 && i === 0) { abre = 1; alAbrir(); } sucio = true; avisa(); despierta(); return true; }
    const v = { i, de: dir > 0 ? 0 : 1, a: dir > 0 ? 1 : 0, p: dir > 0 ? 0 : 1, t: -demora, dura }; vuelos.push(v); vuelos.sort((a, b) => a.i - b.i); if (i === 0) { v.dura = 1300; abriendo = { t: 0 }; tVib = 0; }
    avisa(); despierta(); return true;
  }
  function irA(k) {
    k = clamp(k, 1, hojas.length - 1); if (vuelos.length || abriendo) { cola = k; return; } if (!abre) abre = 1; const d = k - pos, n = Math.min(Math.abs(d), 9); if (!d) return;
    if (quieto || n < 1) { pos = k; abre = 1; sucio = true; avisa(); despierta(); return; }
    if (Math.abs(d) > n) pos = d > 0 ? k - n : k + n;                        // si es lejos, salta y pasa las últimas nueve
    for (let q = 0; q < n; q++) pasa(d > 0 ? 1 : -1, n > 2 ? 480 : 700, q * (n > 2 ? 62 : 150));
  }

  /* ───── el dedo ───── */
  let toque = null;
  lienzo.addEventListener('pointerdown', e => { if (e.button) return; toque = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  lienzo.addEventListener('pointermove', e => {
    if (!toque || quieto) return; const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
    if (!toque.v && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.2 && !vuelos.length && pos > 0) {
      const dir = dx < 0 ? 1 : -1, i = dir > 0 ? pos : pos - 1; if (i < 1 || i >= hojas.length - 1) return;
      toque.v = { i, de: 0, a: 1, p: dir > 0 ? 0 : 1, dedo: true, dir }; vuelos.push(toque.v); toque.x = e.clientX; api.tocado = true; lienzo.setPointerCapture(e.pointerId);
    }
    if (toque.v) { const u = clamp((toque.x - e.clientX) * toque.v.dir / (cw < 700 ? cw * .78 : 460)); toque.v.p = toque.v.dir > 0 ? paso(u) : 1 - paso(u); toque.vel = (e.clientX - (toque.ux ?? e.clientX)); toque.ux = e.clientX; sucio = true; despierta(); }
  });
  const suelta = e => {
    const q = toque; toque = null; if (!q) return;
    if (q.v) { const v = q.v, sigue = v.dir > 0 ? v.p > .22 || q.vel < -5 : v.p < .78 || q.vel > 5, a = v.dir > 0 ? +sigue : +!sigue; Object.assign(v, { dedo: false, de: v.p, a, t: 0, dura: 240 + 420 * Math.abs(a - v.p), libre: true }); avisa(); despierta(); return; }
    if (e.type === 'pointerup' && performance.now() - q.t < 500 && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 9) {
      api.tocado = true; if (!pos && !vuelos.length) { pasa(1); return; }
      const r = lienzo.getBoundingClientRect(), a = aPantalla(HX, 0), h = Math.abs(aPantalla(HX, 422)[1] - aPantalla(HX, -422)[1]) / 2; if (Math.abs(e.clientY - r.top - a[1]) < h * 1.1) pasa(e.clientX - r.left > a[0] ? 1 : -1);
    }
  };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); lienzo.dispatchEvent(new Event('sinluz')); });
  if (window.IntersectionObserver) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { sucio = true; despierta(); } }).observe(lienzo);
  if (window.ResizeObserver) new ResizeObserver(mide).observe(lienzo); else window.addEventListener('resize', mide);

  const api = {
    tocado: false, pasa, irA, aPantalla, aPixel, get pos() { return destino(); }, get abierto() { return pos > 0 || abre > 0; }, get enVuelo() { return vuelos.length > 0; },
    suena(si) { tVib = si && !quieto ? performance.now() : 0; despierta(); },
    async listo() {
      const f = k => bajar(`${base}noche-${fondo}-${k}.webp`).then(i => { fondos[k] = textura(i, false, false); }); const resto = Promise.all([f('b'), f('c')]);
      await Promise.all([f('a'), pide(0, 'f').lista]); mide(); resto.then(() => { sucio = true; despierta(); }); pide(1, 'f'); pide(0, 'd'); return resto;
    }
  };
  return api;
}
