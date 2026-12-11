import * as T from "./vendor/three.min.js";

const $ = (id) => document.getElementById(id);
const KEY = "lab-dibujo-aire-v1";
const MAX = 60000;
const R_GIRO = 1.5;      // radio de la esfera de dibujo en modo giro (m)
const VIDA = 4;          // segundos que dura un trazo con "Estela"
const COLORES = [
  ["#00e5ff", "Cian"], ["#ff4df0", "Magenta"], ["#7dffb4", "Verde"], ["#ffe14d", "Amarillo"], ["#ff8a3d", "Naranja"], ["#ffffff", "Blanco"], ["arco", "Arcoíris"]
];
const S = { color: 0, gro: 3, dist: .5, fov: 62, estela: false, pincel: "dedo" };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const escena = $("escena"), video = $("video"), ui = $("ui");
let renderer = null, scene, camera, geo, mat, pts;
let modo = null, sesionXR = null, stream = null, wake = null;
let n = 0, strokes = [], dibujando = false, ndc = { x: 0, y: 0 }, ult = null, sm = null, hue = 0, ultMs = 0;
let dirtyA = Infinity, dirtyB = -1;
let sinSensor = false, vio = false, yaw = 0, pitch = 0, avisoT = 0;
const qObj = new T.Quaternion(), q1 = new T.Quaternion(-Math.sqrt(.5), 0, 0, Math.sqrt(.5)), q0 = new T.Quaternion(), eul = new T.Euler(), zee = new T.Vector3(0, 0, 1);
const v = new T.Vector3(), pos = new T.Vector3(), camPos = new T.Vector3(), tmp = new T.Color();
let pA, cA, bA, sA;

function estado(t) { $("estado").textContent = t; }
function aviso(t, ms) {
  const a = $("aviso"); a.textContent = t; a.hidden = !t; clearTimeout(avisoT);
  if (t && ms) avisoT = setTimeout(() => { a.hidden = true; }, ms);
}

// ---------- Escena ----------
function creaEscena() {
  if (renderer) return;
  renderer = new T.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  escena.insertBefore(renderer.domElement, ui);
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(60, 1, .02, 60);
  geo = new T.BufferGeometry();
  pA = new T.BufferAttribute(new Float32Array(MAX * 3), 3); cA = new T.BufferAttribute(new Float32Array(MAX * 3), 3);
  bA = new T.BufferAttribute(new Float32Array(MAX), 1); sA = new T.BufferAttribute(new Float32Array(MAX), 1);
  [pA, cA, bA, sA].forEach((a) => a.setUsage(T.DynamicDrawUsage));
  geo.setAttribute("position", pA); geo.setAttribute("aColor", cA); geo.setAttribute("aBirth", bA); geo.setAttribute("aSize", sA);
  geo.setDrawRange(0, 0);
  mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uLife: { value: 0 }, uScale: { value: 600 } },
    vertexShader: `attribute vec3 aColor; attribute float aBirth; attribute float aSize; uniform float uTime, uLife, uScale; varying vec3 vC; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z;
        gl_PointSize = d > 0.03 ? clamp(aSize * uScale / d, 2.0, 160.0) : 0.0; vC = aColor;
        vA = uLife > 0.0 ? clamp(1.0 - (uTime - aBirth) / uLife, 0.0, 1.0) : 1.0; }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0; if (r > 1.0 || vA <= 0.0) discard;
        float core = smoothstep(0.5, 0.0, r); float glow = pow(1.0 - r, 2.0);
        gl_FragColor = vec4(mix(vC, vec3(1.0), core * 0.8), clamp(glow * 0.5 + core * 0.55, 0.0, 1.0) * vA); }`
  });
  pts = new T.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
}

function fovVertical() {
  const w = escena.clientWidth || 1, h = escena.clientHeight || 1, a = w / h;
  const vw = video.videoWidth, vh = video.videoHeight, va = vw && vh ? vw / vh : (h > w ? .75 : 4 / 3);
  const tl = Math.tan(S.fov * Math.PI / 360); // media apertura a lo largo del lado largo del video
  const tanH = va >= 1 ? tl : tl * va, tanV = va >= 1 ? tl / va : tl;
  return 2 * Math.atan(a < va ? tanV : tanH / a) * 180 / Math.PI;
}
function redimensiona() {
  if (!renderer) return;
  const w = escena.clientWidth, h = escena.clientHeight; if (!w || !h) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = fovVertical(); camera.updateProjectionMatrix();
}
window.addEventListener("resize", redimensiona);
if (window.visualViewport) window.visualViewport.addEventListener("resize", redimensiona);
window.addEventListener("orientationchange", () => setTimeout(redimensiona, 250));
video.addEventListener("loadedmetadata", redimensiona);

// ---------- Orientación ----------
function angPantalla() { return ((screen.orientation && typeof screen.orientation.angle === "number" ? screen.orientation.angle : (window.orientation || 0)) * Math.PI) / 180; }
function onOrient(a, b, g) {
  if (a == null || b == null || g == null) return;
  const d = Math.PI / 180;
  eul.set(b * d, a * d, -g * d, "YXZ"); qObj.setFromEuler(eul); qObj.multiply(q1); qObj.multiply(q0.setFromAxisAngle(zee, -angPantalla()));
  if (!vio) { vio = true; camera.quaternion.copy(qObj); sinSensor = false; aviso(""); }
}
const alOrient = (e) => onOrient(e.alpha, e.beta, e.gamma);
async function pideSensores() {
  const DOE = window.DeviceOrientationEvent;
  if (DOE && typeof DOE.requestPermission === "function") {
    try { const r = await DOE.requestPermission(); if (r !== "granted") return false; } catch (e) { return false; }
  }
  window.addEventListener("deviceorientation", alOrient);
  return true;
}

// ---------- Cámara ----------
async function abreCamara() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    video.srcObject = stream; await video.play().catch(() => {}); return true;
  } catch (e) { stream = null; return false; }
}

// ---------- Trazos ----------
function colorActual() {
  const c = COLORES[S.color] || COLORES[0];
  if (c[0] === "arco") { tmp.setHSL(hue % 1, 1, .6); } else tmp.set(c[0]);
  return tmp;
}
function marca(i) { if (i < dirtyA) dirtyA = i; if (i > dirtyB) dirtyB = i; }
function compacta() {
  const now = performance.now() / 1000, b = bA.array; let k = 0;
  while (k < n && now - b[k] > VIDA) k++;
  if (k === 0) return false;
  pA.array.copyWithin(0, k * 3, n * 3); cA.array.copyWithin(0, k * 3, n * 3); bA.array.copyWithin(0, k, n); sA.array.copyWithin(0, k, n);
  n -= k; strokes = strokes.map((s) => ({ start: Math.max(0, s.start - k) })).filter((s) => s.start < n);
  if (ult) ult = null; marca(0); marca(Math.max(0, n - 1)); geo.setDrawRange(0, n); return true;
}
function ponPunto(p, c, size, now) {
  if (n >= MAX && !(S.estela && compacta())) { aviso("Se llenó el lienzo. Borra o deshaz algo para seguir.", 2500); dibujando = false; return false; }
  const i = n++;
  pA.array[i * 3] = p.x; pA.array[i * 3 + 1] = p.y; pA.array[i * 3 + 2] = p.z;
  cA.array[i * 3] = c.r; cA.array[i * 3 + 1] = c.g; cA.array[i * 3 + 2] = c.b; bA.array[i] = now; sA.array[i] = size; marca(i);
  return true;
}
function apunta(out) {
  const cam = modo === "espacio" ? (renderer.xr.getCamera().cameras[0] || renderer.xr.getCamera()) : camera;
  const x = S.pincel === "centro" ? 0 : ndc.x, y = S.pincel === "centro" ? 0 : ndc.y;
  v.set(x, y, .5).unproject(cam); camPos.setFromMatrixPosition(cam.matrixWorld); v.sub(camPos).normalize();
  const d = modo === "espacio" ? S.dist : R_GIRO;
  out.copy(camPos).addScaledVector(v, d); return d;
}
function avanza(now) {
  const d = apunta(pos), size = S.gro * .01 * d;
  if (!sm) sm = pos.clone(); else sm.lerp(pos, .65);
  const paso = Math.max(size * .12, .001), c = colorActual();
  if (!ult) { if (!ponPunto(sm, c, size, now)) return; ult = sm.clone(); strokes.push({ start: n - 1 }); geo.setDrawRange(0, n); return; }
  const dist = ult.distanceTo(sm); if (dist < paso) return;
  const k = Math.min(240, Math.floor(dist / paso)), a = ult.clone(), b = sm;
  for (let j = 1; j <= k; j++) {
    hue += paso * 1.4; const cc = colorActual();
    v.lerpVectors(a, b, j / k); if (!ponPunto(v, cc, size, now)) break;
  }
  ult.copy(b); geo.setDrawRange(0, n);
}
function subeDatos() {
  if (dirtyB < dirtyA) return;
  const rng = (a, s) => { a.clearUpdateRanges(); a.addUpdateRange(dirtyA * s, (dirtyB - dirtyA + 1) * s); a.needsUpdate = true; };
  rng(pA, 3); rng(cA, 3); rng(bA, 1); rng(sA, 1); dirtyA = Infinity; dirtyB = -1;
}
function empieza(x, y) { if (x !== undefined) fijaNdc(x, y); dibujando = true; ult = null; sm = null; }
function termina() { dibujando = false; ult = null; sm = null; }
function deshacer() { const s = strokes.pop(); if (!s) return; n = s.start; geo.setDrawRange(0, n); ult = null; }
function borrar() { n = 0; strokes = []; geo.setDrawRange(0, 0); ult = null; dirtyA = Infinity; dirtyB = -1; }
function fijaNdc(cx, cy) { const r = escena.getBoundingClientRect(); ndc.x = ((cx - r.left) / r.width) * 2 - 1; ndc.y = -(((cy - r.top) / r.height) * 2 - 1); }

// ---------- Bucle ----------
function bucle(t, frame) {
  const now = performance.now() / 1000;
  if (modo === "giro") {
    if (vio) camera.quaternion.slerp(qObj, .55);
    else if (sinSensor) { eul.set(pitch, yaw, 0, "YXZ"); camera.quaternion.setFromEuler(eul); }
  }
  if (dibujando) avanza(now);
  if (S.estela && n > 0 && now - bA.array[n - 1] > VIDA + .2) { n = 0; strokes = []; geo.setDrawRange(0, 0); ult = null; }
  subeDatos();
  mat.uniforms.uTime.value = now; mat.uniforms.uLife.value = S.estela ? VIDA : 0;
  let hpx, p5;
  if (modo === "espacio") { const c = renderer.xr.getCamera().cameras[0]; hpx = c && c.viewport ? c.viewport.w : renderer.domElement.height; p5 = c ? c.projectionMatrix.elements[5] : 1.7; }
  else { hpx = renderer.domElement.height; p5 = camera.projectionMatrix.elements[5]; }
  mat.uniforms.uScale.value = (hpx / 2) * p5;
  renderer.render(scene, camera);
  void frame; void t;
}

// ---------- Interacción ----------
let rot = null;
escena.addEventListener("contextmenu", (e) => e.preventDefault());
escena.addEventListener("beforexrselect", (e) => { if (e.target !== escena) e.preventDefault(); });
escena.addEventListener("pointerdown", (e) => {
  if (!modo || e.target.closest("button, input, label, .da-ajustes, .da-colores")) return;
  if (modo === "giro" && sinSensor && (e.button === 2 || e.shiftKey)) { rot = { x: e.clientX, y: e.clientY, yaw, pitch }; try { escena.setPointerCapture(e.pointerId); } catch (_) {} return; }
  if (S.pincel === "centro") return;
  try { escena.setPointerCapture(e.pointerId); } catch (_) {}
  empieza(e.clientX, e.clientY);
});
escena.addEventListener("pointermove", (e) => {
  if (rot) { yaw = rot.yaw - (e.clientX - rot.x) * .004; pitch = Math.max(-1.45, Math.min(1.45, rot.pitch - (e.clientY - rot.y) * .004)); return; }
  if (dibujando && S.pincel === "dedo") fijaNdc(e.clientX, e.clientY);
});
const suelta = () => { rot = null; if (S.pincel === "dedo") termina(); };
escena.addEventListener("pointerup", suelta); escena.addEventListener("pointercancel", suelta);
const bd = $("u-dibujar");
bd.addEventListener("pointerdown", (e) => { e.preventDefault(); try { bd.setPointerCapture(e.pointerId); } catch (_) {} bd.classList.add("on"); empieza(); });
const finDib = () => { bd.classList.remove("on"); termina(); };
bd.addEventListener("pointerup", finDib); bd.addEventListener("pointercancel", finDib);
document.addEventListener("keydown", (e) => {
  if (!modo) return;
  if (e.key === "Escape") salir();
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); deshacer(); }
});

// ---------- Interfaz ----------
function pintaColores() {
  const cont = $("colores"); cont.textContent = "";
  COLORES.forEach((c, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-label", c[1]); b.setAttribute("aria-checked", i === S.color ? "true" : "false");
    b.style.background = c[0] === "arco" ? "conic-gradient(#ff4d4d, #ffe14d, #7dffb4, #00e5ff, #ff4df0, #ff4d4d)" : c[0]; b.style.color = c[0] === "arco" ? "#fff" : c[0];
    b.addEventListener("click", () => { S.color = i; guarda(); pintaColores(); }); cont.appendChild(b);
  });
}
function pintaAjustes() {
  $("a-gro").value = S.gro; $("o-gro").textContent = S.gro; $("a-dist").value = S.dist; $("o-dist").textContent = Math.round(S.dist * 100) + " cm";
  $("a-fov").value = S.fov; $("o-fov").textContent = S.fov + "°";
  $("u-estela").setAttribute("aria-pressed", S.estela); $("u-pincel").textContent = S.pincel === "dedo" ? "Pincel: dedo" : "Pincel: centro";
  $("mira").hidden = S.pincel !== "centro" || !modo; $("u-dibujar").hidden = S.pincel !== "centro" || !modo;
}
$("a-gro").addEventListener("input", function () { S.gro = +this.value; guarda(); pintaAjustes(); });
$("a-dist").addEventListener("input", function () { S.dist = +this.value; guarda(); pintaAjustes(); });
$("a-fov").addEventListener("input", function () { S.fov = +this.value; guarda(); pintaAjustes(); redimensiona(); });
$("u-estela").addEventListener("click", () => { S.estela = !S.estela; guarda(); pintaAjustes(); });
$("u-pincel").addEventListener("click", () => { S.pincel = S.pincel === "dedo" ? "centro" : "dedo"; termina(); guarda(); pintaAjustes(); aviso(S.pincel === "centro" ? "Mantén el botón rosado y mueve el teléfono para dibujar." : "Toca y arrastra por la pantalla para dibujar.", 3000); });
$("u-ajustes").addEventListener("click", function () { const a = $("ajustes"); a.hidden = !a.hidden; this.setAttribute("aria-expanded", String(!a.hidden)); });
$("u-deshacer").addEventListener("click", deshacer); $("u-borrar").addEventListener("click", borrar); $("u-salir").addEventListener("click", () => salir());
$("u-foto").addEventListener("click", foto);

function foto() {
  if (modo !== "giro") return;
  renderer.render(scene, camera);
  const W = renderer.domElement.width, H = renderer.domElement.height, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"); g.fillStyle = "#05060f"; g.fillRect(0, 0, W, H);
  if (video.videoWidth) {
    const va = video.videoWidth / video.videoHeight, a = W / H; let sw = video.videoWidth, sh = video.videoHeight, sx = 0, sy = 0;
    if (a > va) { sh = sw / a; sy = (video.videoHeight - sh) / 2; } else { sw = sh * a; sx = (video.videoWidth - sw) / 2; }
    g.drawImage(video, sx, sy, sw, sh, 0, 0, W, H);
  }
  g.drawImage(renderer.domElement, 0, 0);
  c.toBlob((b) => {
    if (!b) return; const d = new Date(), z = (x) => (x < 10 ? "0" : "") + x, a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "dibujo-aire-" + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + "-" + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()) + ".png";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }, "image/png");
}

// ---------- Modos ----------
async function pideWake() { try { if (navigator.wakeLock) wake = await navigator.wakeLock.request("screen"); } catch (e) {} }
function muestra(m) {
  modo = m; escena.hidden = false; escena.classList.toggle("xr", m === "espacio"); document.documentElement.style.overflow = "hidden";
  $("u-foto").hidden = m !== "giro"; $("l-fov").hidden = m !== "giro"; $("l-dist").hidden = m !== "espacio";
  pintaColores(); pintaAjustes(); borrar(); redimensiona();
}
async function iniciaGiro() {
  creaEscena(); estado("Pidiendo permisos…");
  const okS = await pideSensores(); const okC = await abreCamara();
  vio = false; sinSensor = false; yaw = 0; pitch = 0; muestra("giro");
  renderer.setAnimationLoop(bucle); pideWake();
  setTimeout(() => {
    if (modo !== "giro" || vio) return; sinSensor = true;
    aviso(okS ? "No llega información de giro. Arrastra con el botón derecho (o Shift + arrastrar) para girar la vista." : "Sin permiso de movimiento: el dibujo no podrá quedar fijo. Arrastra con Shift para girar la vista.", 6000);
  }, 1500);
  if (!okC) aviso("No se pudo abrir la cámara; dibujarás sobre fondo oscuro.", 4000); else if (!okS) aviso("No diste permiso de movimiento: el dibujo no quedará fijo al girar.", 4000);
  estado("");
}
async function iniciaEspacio() {
  creaEscena(); estado("Iniciando realidad aumentada…");
  let paso = "preparar";
  try {
    // El contenedor de la interfaz debe estar visible antes de pedir la sesión (superposición DOM).
    muestra("espacio"); await new Promise((r) => requestAnimationFrame(r));
    renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType("local");
    paso = "pedir la sesión";
    sesionXR = await navigator.xr.requestSession("immersive-ar", { optionalFeatures: ["local", "dom-overlay"], domOverlay: { root: escena } });
    sesionXR.addEventListener("end", () => { sesionXR = null; if (modo === "espacio") salir(true); });
    paso = "conectar el render";
    await renderer.xr.setSession(sesionXR); renderer.setAnimationLoop(bucle);
    aviso("Mueve el teléfono para que detecte el espacio y empieza a dibujar.", 4000); estado("");
  } catch (e) {
    try { if (sesionXR) await sesionXR.end(); } catch (_) {}
    renderer.xr.enabled = false; sesionXR = null; modo = null; escena.hidden = true; escena.classList.remove("xr"); document.documentElement.style.overflow = "";
    let diag = "";
    if (paso === "pedir la sesión" && e && e.name === "NotSupportedError") {
      // Diagnóstico: ¿funciona una sesión AR básica, sin superposición de interfaz?
      try { const t = await navigator.xr.requestSession("immersive-ar"); try { await t.end(); } catch (_) {} diag = " Una sesión AR básica sí funciona, así que el problema es la superposición de la interfaz."; }
      catch (e2) { diag = e2 && e2.name === "NotAllowedError" ? " (No pude hacer la prueba básica: el navegador pidió un nuevo toque.)" : " Ni una sesión AR básica funciona (" + (e2 && e2.name ? e2.name : "error") + "): suele significar que falta “Servicios de Google Play para RA” (ARCore) o que el teléfono no es compatible."; }
    }
    estado("No se pudo iniciar el modo espacio al " + paso + " (" + (e && e.name ? e.name : "error") + (e && e.message ? ": " + e.message : "") + ")." + diag + " Prueba el modo giro.");
  }
}
function salir(fin) {
  termina(); if (renderer) renderer.setAnimationLoop(null);
  if (sesionXR && !fin) { try { sesionXR.end(); } catch (e) {} }
  if (renderer) renderer.xr.enabled = false;
  window.removeEventListener("deviceorientation", alOrient);
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } video.srcObject = null;
  if (wake) { try { wake.release(); } catch (e) {} wake = null; }
  modo = null; sesionXR = null; escena.hidden = true; escena.classList.remove("xr"); document.documentElement.style.overflow = ""; aviso("");
}
$("b-giro").addEventListener("click", iniciaGiro);
$("b-espacio").addEventListener("click", iniciaEspacio);
(async function revisaXR() {
  const b = $("b-espacio"), t = $("t-espacio");
  try {
    if (navigator.xr && (await navigator.xr.isSessionSupported("immersive-ar"))) { b.disabled = false; t.textContent = "El dibujo queda fijo en el espacio real, incluso si caminas alrededor."; return; }
  } catch (e) {}
  t.textContent = "No disponible en este dispositivo. Existe solo en Chrome de Android con ARCore.";
})();
window.__da = { pt: (i) => [pA.array[i * 3], pA.array[i * 3 + 1], pA.array[i * 3 + 2]], proy: (p) => { camera.updateMatrixWorld(); const q = new T.Vector3(p[0], p[1], p[2]).project(camera); return [q.x, q.y, q.z]; }, onOrient, estado: () => ({ modo, n, strokes: strokes.length, fov: camera ? camera.fov : null, vio, sinSensor }), cam: () => camera, deshacer, borrar, S };
