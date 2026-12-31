import * as THREE from "three";
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";
import {narabe} from "./narabe.js";
import {egaku, mojiK, jiY, iroF} from "./e.js?v=12";

// ==== 見た目の部分（ここだけ替えれば、表紙や背が変わる。写真の並びには触らない） ====
const D = globalThis.HON || null; // 編集ページから渡された中身。なければ見本の60枚
const MISE = D ? D.mise : "花の写真館", TOSI = D ? [D.tosi] : ["2027", "2028", "2029", "2030", "2031"], HI = D ? D.hi : "2027.1.6", NUNO = D ? [D.nuno] : ["#3a4a3c", "#8f877a", "#6d4a3c", "#48525a", "#a39d92"], N2 = (TOSI.length-1)/2;
const HYOSI = D?.omote === "o" ? {} : {a:{na:"すける紙"}, b:{na:"布と小さな1枚"}, c:{na:"続く墨"}}, SEN = [["1", "細い"], ["2", "強弱"], ["3", "一か所だけ太い"]];
const EH = ["ko.jpg", "nuno.jpg", ...[1, 2, 3].flatMap(k => [`omote_c${k}.jpg`, `se_c${k}.jpg`, `last${k}.jpg`]), ...(D?.omote === "o" ? ["hyo.jpg", "nuno_o.jpg"] : [])], EE = {};
let ima = D?.omote || "a", sen = D?.sen || "2"; const SUMI = "#1d1c1b", SEP = .27; // SEP は棚での本と本の間
const moji = (g, t, x, y, px, w, c) => { g.font = `${w} ${px}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`; g.letterSpacing = `${px*.05}px`; g.fillStyle = c; g.fillText(t, x, y); };
const nunoE = (g, w, h, iro, e = "nuno.jpg") => { g.fillStyle = iro; g.fillRect(0, 0, w, h); { g.globalCompositeOperation = "multiply"; g.drawImage(EE[e], 0, 0, w, h); g.globalCompositeOperation = "source-over"; } }; // 布の表紙と背だけに布の目を付ける。中のページは無地
function omoteE(k, y) { const [c, g] = mk(1000, 1420), hi = y ? TOSI[y] : HI; let iro = SUMI; if (k === "o") { g.drawImage(EE["hyo.jpg"], 0, 0, 1000, 1420); return c; }
  if (k === "a") g.drawImage(p1.omote, 0, 0); else if (k === "c") g.drawImage(EE[`omote_c${sen}.jpg`], 0, 0);
  else { nunoE(g, 1000, 1420, NUNO[y]); g.fillStyle = "#0004"; g.fillRect(488, 176, 412, 538); g.drawImage(EE["ko.jpg"], 494, 182); iro = "#fff"; }
  moji(g, MISE, 86, 1222, 46, 500, iro); moji(g, hi, 86, 1282, 34, 400, iro); return c; }
// 背の絵。棚では画面に対して90度回るので、回してかく
function seE(k, y) { const sw = Math.round(TALL/(H+2*OV)*1420), [c, g] = mk(1420, sw); g.setTransform(0, -1, 1, 0, 0, sw); let iro = SUMI;
  const akarui = /^#[\da-f]{6}$/i.test(NUNO[y]) ? [.3, .59, .11].reduce((a, v, i) => a+v*parseInt(NUNO[y].substr(1+i*2, 2), 16), 0) > 150 : true;
  if (k === "o" && D.te !== "su") { if (D.te === "nu") nunoE(g, sw, 1420, NUNO[y], "nuno_o.jpg"); else { g.fillStyle = NUNO[y]; g.fillRect(0, 0, sw, 1420); } iro = akarui ? SUMI : "#fff"; }
  else if (k === "o") { g.fillStyle = "#fbfbfa"; g.fillRect(0, 0, sw, 1420); }
  else if (k === "b") { nunoE(g, sw, 1420, NUNO[y]); iro = "#fff"; }
  else { const im = EE[`se_c${sen}.jpg`], t = 1420/im.height; g.drawImage(im, -(y*SEP/(H+2*OV)*1420+(SEP*5-(SEP-TALL))/(H+2*OV)*0), 0, im.width*t, 1420); }
  g.save(); g.translate(sw/2, 1420*.80); g.rotate(Math.PI/2); g.textBaseline = "middle"; moji(g, TOSI[y], 0, 0, 58, 500, iro); g.restore(); return c; }
// ==== 中身の部分 ====
const MUKI = D ? D.muki : await (await fetch("muki.json")).json(), KAZU = MUKI.length, page = D ? D.page : narabe(MUKI, 32);
const syasin = i => D ? D.url[i] : `p/${String(i).padStart(2, "0")}.jpg`;

let owari = false; const AC = new AbortController();
const $ = id => document.getElementById(id), cv = $("c"), SIZUKA = matchMedia("(prefers-reduced-motion:reduce)").matches;
const W = 1, H = 1.42, T = .005, CT = .028, OV = .02, NP = page.length+2, NS = 44, NZ = 10, PW = 1000, PH = 1420; // 1枚目はすける紙、最後は相談のページ
let R;
try { R = new THREE.WebGLRenderer({canvas:cv, antialias:true, powerPreference:"high-performance"}); } catch (e) { $("load").hidden = true; $("err").hidden = false; throw e; }
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = null; R.setClearColor(0xffffff, 1); scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .36;
const cam = new THREE.PerspectiveCamera(28, 1, .6, 40); scene.add(new THREE.HemisphereLight(0xffffff, 0xc4c4c4, 1));
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", {willReadFrequently:true})]; };
const key = new THREE.SpotLight(0xffffff, 60, 0, .46, .5, 2); key.position.set(-1.9, 5.2, -2.6); key.target.position.set(.05, 0, .1); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 2; key.shadow.camera.far = 9; key.shadow.bias = -.0004; key.shadow.normalBias = .012; key.shadow.radius = 9; scene.add(key, key.target);

const kami = (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); }; // 余白は無地。模様は付けない
const tojime = (g, w, h, r) => { const q = g.createLinearGradient(r ? w : 0, 0, r ? w*.86 : w*.14, 0); [[0, .3], [.08, .19], [.25, .09], [.5, .035], [.75, .01], [1, 0]].forEach(([p, a]) => q.addColorStop(p, `rgba(30,30,32,${a})`)); g.fillStyle = q; g.fillRect(r ? w*.86 : 0, 0, w*.14, h); const u = g.createLinearGradient(r ? w : 0, 0, r ? 0 : w, 0); [[.1, .035], [.2, .008], [.32, 0], [.55, .018], [.8, .05], [1, .1]].forEach(([p, a]) => u.addColorStop(p, `rgba(30,30,34,${a})`)); g.fillStyle = u; g.fillRect(0, 0, w, h); }; // 紙の丸みの、ゆるい影と 折り目のうすい影だけ
const tex = (c, ura) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (ura) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; } return t; };
const li = s => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ng(new Error(s)); i.src = s; });

const yukaM = new THREE.ShadowMaterial({opacity:.05});
// 真っ白な床。影だけが落ちる
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), yukaM); m.rotation.x = -Math.PI/2; m.receiveShadow = true; scene.add(m); }
// 本
const root = new THREE.Group(), book = new THREE.Group(); root.visible = false; root.add(book); scene.add(root);
// 本のまわりの、うすくぼけた影。白い背景でも紙のふちが分かるように
const boka = (() => { const [c, g] = mk(320, 400), w = 320/1.55, h = 400/1.94; g.shadowColor = "rgba(20,20,24,.62)"; g.shadowBlur = 26; g.shadowOffsetX = 1000; g.shadowOffsetY = 3; g.fillRect((320-w)/2-1000, (400-h*1.42)/2, w, h*1.42); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.94), new THREE.MeshBasicMaterial({map:tex(c), transparent:true, depthWrite:false, toneMapped:false})); m.rotation.x = -Math.PI/2; m.position.set(0, .001, .035); m.visible = false; scene.add(m); return m; })();
const board = new THREE.MeshStandardMaterial({roughness:.95}), hyo = new THREE.MeshStandardMaterial({roughness:.9});
const box = (w, h, d, x, y, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(x, y, 0), m); b.castShadow = b.receiveShadow = true; book.add(b); return b; };
const TALL = 2*CT+NP*T, PY = TALL/2; box(W+OV, CT, H+2*OV, (W+OV)/2, CT/2, board);
const seM = new THREE.MeshStandardMaterial({roughness:.9}), se = box(CT, TALL, H+2*OV, -CT/2, TALL/2, [board, seM, board, board, board, board]), cover = box(W+OV, CT, H+2*OV, (W+OV)/2, PY-CT/2, [board, board, hyo, board, board, board]); cover.position.y = PY;
const kasane = (() => { const [c, g] = mk(4, 256); { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#f4f4f3"); q.addColorStop(1, "#d6d6d6"); g.fillStyle = q; } g.fillRect(0, 0, 4, 256); g.fillStyle = "rgba(40,40,44,.13)"; for (let i = 1; i < 13; i++) g.fillRect(0, Math.round(i*256/13), 4, 3); const t = tex(c); t.anisotropy = 16; return t; })();
const taba = new THREE.MeshStandardMaterial({map:kasane, roughness:.95, side:THREE.DoubleSide});
const tabaG = () => { const g = new THREE.BufferGeometry(), n = NS+1, N = n*4+4, uv = new Float32Array(N*2), idx = []; for (const o of [0, n*2]) for (let k = 0; k < NS; k++) { const a = o+k, b = o+n+k; idx.push(a, b, a+1, a+1, b, b+1); } const e = n*4; idx.push(e, e+1, e+2, e+2, e+1, e+3);
  for (let i = 0; i < N; i++) { const ue = i < n*4 ? Math.floor(i/n)%2 === 0 : (i-n*4)%2 === 0; uv[i*2] = 0; uv[i*2+1] = +ue; } g.setIndex(idx); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N*3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); const m = new THREE.Mesh(g, taba); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; book.add(m); return m; };
const migi = tabaG(), hidari = tabaG();
function tabaK(m, s, L, y) { const h = Math.max(.0004, y-T*.7-CT), p = m.geometry.attributes.position.array, n = NS+1, q = L ? L.geo.attributes.position.array : null, D = (H-.006)/2, soto = .014*cl(h/.15, 0, 1); m.visible = h > .001; if (!m.visible) return;
  for (let k = 0; k < n; k++) { const x = q ? q[k*3] : s*k/NS*W, t = q ? Math.max(CT, q[k*3+1]-T*.8) : y-T*.7, b = x+s*soto*(k/NS)**6; [[k, x, t, D], [n+k, b, CT, D+soto*.4], [2*n+k, x, t, -D], [3*n+k, b, CT, -D-soto*.4]].forEach(([i, X, Y, Z]) => { p[i*3] = X; p[i*3+1] = Y; p[i*3+2] = Z; }); }
  const e = n*4*3, a = (n-1)*3, c = (2*n-1)*3, d = (3*n-1)*3, f = (4*n-1)*3; [a, c, d, f].forEach((o, i) => { for (let j = 0; j < 3; j++) p[e+i*3+j] = p[o+j]; }); m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); }
const uraE = (() => { const [c, g] = mk(500, 710); kami(g, 500, 710); tojime(g, 500, 710, true); return tex(c, true); })();

// 棚に並ぶ5冊（閉じた姿だけの軽い本）
const tana = TOSI.map((_, y) => { const g = new THREE.Group(), b = new THREE.MeshStandardMaterial({roughness:.95}), o = new THREE.MeshStandardMaterial({roughness:.9}), s = new THREE.MeshStandardMaterial({roughness:.9}), add = (w, h, d, x, yy, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(x, yy, 0), m); q.castShadow = q.receiveShadow = true; q.userData.y = y; g.add(q); };
  add(W+OV, CT, H+2*OV, (W+OV)/2, CT/2, b); add(W+OV, CT, H+2*OV, (W+OV)/2, PY-CT/2, [b, b, o, b, b, b]); cover.position.y = PY; g.children[1].position.y = PY; add(CT, TALL, H+2*OV, -CT/2, TALL/2, [b, s, b, b, b, b]); add(W-.006, TALL-2*CT, H-.006, W/2, TALL/2, taba); scene.add(g); return {g, b, o, s, y, now:null}; });
// 紙。絵は、開いている所の前後だけ作り、離れたら捨てる（iPhone のメモリを使いすぎないため）
// ==== すける膜 ====
// 表紙の膜も、開いた1枚目の膜も、1ページ目の絵そのものをぼかして見せる。だから大きさも位置もずれない
const MAKU = .2, UTI = "246,245,244", hame = (g, im, s) => { const [x, y, w, h] = s.w; egaku(g, im, {...s, w:s.siro}, x*PW, y*PW, w*PW, h*PW); };
const sita = (g, p) => { if (p.bg) { g.fillStyle = p.bg; g.fillRect(0, 0, PW, PH); } }, moziE = (g, p) => { for (const t of p.t || []) mojiK(g, t, PW); };
const bokasu = a => { let m = a; for (const w of [500, 250, 125, 62, 44, 62, 125, 250, 500, 1000]) { const [c, q] = mk(w, Math.round(w*PH/PW)); q.imageSmoothingQuality = "high"; q.drawImage(m, 0, 0, c.width, c.height); m = c; } return m; };
let p1 = null; async function p1E() { const l = await Promise.all(page[0].sya.map(s => li(syasin(s.i)))), [a, g] = mk(PW, PH); kami(g, PW, PH); sita(g, page[0]); g.imageSmoothingQuality = "high"; page[0].sya.forEach((s, i) => hame(g, l[i], s)); moziE(g, page[0]); const b = bokasu(a), [o, q] = mk(PW, PH), y = PH*MAKU; q.drawImage(b, 0, 0); q.fillStyle = `rgba(${UTI},.38)`; q.fillRect(0, 0, PW, PH); q.drawImage(a, 0, 0, PW, y, 0, 0, PW, y); q.fillStyle = "rgba(20,20,24,.12)"; q.fillRect(0, y-2, PW, 2); tojime(b.getContext("2d"), PW, PH, false); const t = new THREE.CanvasTexture(b); t.anisotropy = 4; p1 = {omote:o, boke:t}; }
const makuM = () => new THREE.ShaderMaterial({transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:{boke:{value:null}, ji:{value:null}, me:{value:new THREE.Vector3()}, W:{value:W}, H:{value:H}, ue:{value:1-MAKU}},
  vertexShader:"attribute float sukima; varying vec3 vP, vN; varying vec2 vU; varying float vS; void main(){ vP = position; vN = normal; vU = uv; vS = sukima; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }",
  // 目から膜を通って、下の紙に当たる所の絵を見せる。紙から離れるほど白くかすむ
  fragmentShader:`uniform sampler2D boke, ji; uniform vec3 me; uniform float W, H, ue; varying vec3 vP, vN; varying vec2 vU; varying float vS;
  void main(){ if (vU.y > ue) discard; vec3 d = vP-me, q = vP+d*(vS/max(.05, -d.y)), shiro = vec3(${UTI})/255.; float sita = smoothstep(-.012, .006, q.x), usu = mix(.38, .74, smoothstep(0., .55, vS));
    vec3 c = mix(shiro, mix(texture2D(boke, vec2(clamp(q.x/W, 0., 1.), .5-q.z/H)).rgb, shiro, usu), sita); c *= mix(.88, 1., smoothstep(0., .8, abs(normalize(vN).y))); if (vU.y > ue-.0015) c *= .9;
    vec4 t = texture2D(ji, vU); c = mix(c, t.rgb/max(t.a, .001), t.a*(gl_FrontFacing ? 1. : .3)); gl_FragColor = vec4(c, mix(.66, 1., sita)); }`});
const leaves = []; let small, dirty = true;
for (let i = 0; i < NP; i++) { const geo = new THREE.BufferGeometry(), n = (NS+1)*(NZ+1), uv = new Float32Array(n*2), idx = [];
  for (let j = 0; j <= NZ; j++) for (let k = 0; k <= NS; k++) { const v = j*(NS+1)+k; uv[v*2] = k/NS; uv[v*2+1] = 1-j/NZ; if (j < NZ && k < NS) idx.push(v, v+NS+1, v+1, v+1, v+NS+1, v+NS+2); }
  geo.setIndex(idx); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n*3), 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const S = i === 0, ko = o => new THREE.MeshLambertMaterial({toneMapped:false, color:0xcccccc, emissive:0xcdcdcd, emissiveMap:o.map || null, ...o}), L = {i, geo, p:0, tw:null, tilt:0, lead:0, leadTo:0};
  L.f = S ? makuM() : ko({}); if (S) geo.setAttribute("sukima", new THREE.BufferAttribute(new Float32Array(n), 1)); L.ms = [new THREE.Mesh(geo, L.f), new THREE.Mesh(geo, S ? new THREE.MeshBasicMaterial({visible:false}) : ko({map:uraE, emissiveMap:uraE, side:THREE.BackSide, color:0xd6d6d6, emissive:0xb4b4b4}))];
  L.ms.forEach((m, q) => { m.castShadow = !S; m.receiveShadow = true; m.frustumCulled = false; m.visible = false; if (S) m.renderOrder = 2-q; book.add(m); }); leaves.push(L); }
const sheet = i => [i%12*96, Math.floor(i/12)*96];
function kaku(L) { // そのページの絵を描く。写真が届く前は、小さな絵をぼかして置いておく
  if (L.i === 0) { if (!L.map) { const [c, q] = mk(PW, PH); moji(q, MISE, 86, 1222, 46, 500, SUMI); moji(q, era > 0 ? TOSI[era] : HI, 86, 1282, 34, 400, SUMI); L.map = new THREE.CanvasTexture(c); L.map.anisotropy = 8; L.f.uniforms.ji.value = L.map; L.f.uniforms.boke.value = p1.boke; } return; } // 膜には店名と日付だけ
  if (!L.g) { const [c, g] = mk(PW, PH); L.c = c; L.g = g; L.map = L.f.map = L.f.emissiveMap = tex(c); L.f.needsUpdate = true; L.im = {}; }
  const g = L.g; kami(g, PW, PH); g.imageSmoothingQuality = "high";
  if (L.i === NP-1) { g.drawImage(EE[`last${sen}.jpg`], 0, 0, PW, PH); if (D) { g.fillStyle = "#fff"; g.fillRect(60, 1080, 880, 220); moji(g, MISE, 106, 1146, 38, 400, SUMI); if (D.soudan) { moji(g, "次の撮影を相談する", 106, 1240, 46, 500, SUMI); g.fillRect(106, 1262, 438, 2); } } }
  else { sita(g, page[L.i-1]); for (const ss of page[L.i-1].sya) { const {i, w:[x, y, w, h]} = ss, im = L.im[i], X = x*PW, Y = y*PW, A = w*PW, B = h*PW;
    if (im) hame(g, im, ss);
    else { const [sx, sy] = sheet(i), t = MUKI[i] === "T"; g.drawImage(small, sx+1, sy+1, t ? 62 : 94, t ? 94 : 62, X, Y, A, B);
      if (!L.mati?.[i]) { (L.mati ||= {})[i] = 1; li(syasin(i)).then(im => { if (!L.im) return; L.im[i] = im; kaku(L); dirty = true; }).catch(() => {}).finally(() => { if (L.mati) L.mati[i] = 0; }); } } moziE(g, page[L.i-1]); } }
  tojime(g, PW, PH, false); L.map.needsUpdate = true; }
function suteru(L) { if (!L.map || L.i === 0) return; L.map.dispose(); L.f.map = L.f.emissiveMap = null; L.c.width = L.c.height = 0; L.map = L.g = L.c = L.im = L.mati = null; }
const yR = i => CT+(NP-i)*T-T/2, yL = i => CT+(i+1)*T-T/2, sm = x => x*x*(3-2*x), cl = (x, a, b) => Math.min(b, Math.max(a, x));
let coverP = 0;
function takasa(M) { const p = M.geo.attributes.position.array; return x => { const u = cl(Math.abs(x)/W*NS, 0, NS-.001), k = Math.floor(u), f = u-k; return p[k*3+1]*(1-f)+p[k*3+4]*f; }; }
// 紙の長さを保ったまま、場所ごとに少しずつ遅れて回す
function shape(L, now) { const p = L.p, a = L.lead, pos = L.geo.attributes.position.array, ds = W/NS, yy = (1-sm(p))*yR(L.i)+sm(p)*yL(L.i), gut = .42*coverP*Math.cos(Math.PI*p)*cl((yy-CT)/.021, .02, 1), fuku = .23*coverP*Math.cos(Math.PI*p)*cl((yy-CT)/.09, .3, 1); let wob = 0;
  if (L.wob) { const t = (now-L.wob.t)/1000; if (t > 1.1) L.wob = null; else wob = .3*Math.exp(-t*4.5)*Math.abs(Math.sin(t*12))*L.wob.s; }
  const y0 = yy-.042*Math.abs(gut)*Math.cos(Math.PI*p)**2, naka = p > 0 && p < 1 || L.wob, tg = leaves[L.i+1], me = leaves[L.i-1], hR = naka && tg && tg.p === 0 ? takasa(tg) : () => 0, hL = naka && me && me.p === 1 ? takasa(me) : () => 0;
  for (let j = 0; j <= NZ; j++) { const zn = j/NZ*2-1, z = zn*H/2, D = 1.05*(1+L.tilt*zn); let x = 0, y = y0, v = j*(NS+1)*3; pos[v] = 0; pos[v+1] = y; pos[v+2] = z;
    for (let k = 1; k <= NS; k++) { const s = (k-.5)/NS, q = cl(p*(1+D)-D*(a*(1-s)+(1-a)*s**.85), 0, 1), ph = cl(Math.PI*sm(q)+gut*Math.exp(-s/.045)+fuku*(1-1.6*s**.6)+wob*s*s, -.3, Math.PI+.3); x += Math.cos(ph)*ds; y += Math.sin(ph)*ds; v += 3; pos[v] = x; pos[v+1] = naka ? Math.max(y, (x >= 0 ? hR(x) : hL(x))+T*.9) : y; pos[v+2] = z; } }
  if (L.i === 0 && leaves[1]) { const h = takasa(leaves[1]), q = L.geo.attributes.sukima.array; for (let k = 0; k < q.length; k++) q[k] = Math.max(0, pos[k*3+1]-(pos[k*3] > 0 ? h(pos[k*3]) : yL(0))-T*1.2); L.geo.attributes.sukima.needsUpdate = true; }
  L.geo.attributes.position.needsUpdate = true; L.geo.computeVertexNormals(); }

// ---- 動かす ----
let mode = "tana", ready = false, camA, camB, camT = null, covT = null, drag = null, era = -1, zoom = 0; // era は棚で前に出した本
const turned = () => { let n = 0; for (const L of leaves) if (L.p > .5) n++; return n; }, ease = t => t < .5 ? 4*t**3 : 1-(-2*t+2)**3/2, out = t => 1-(1-t)**3, V = (x, y, z) => new THREE.Vector3(x, y, z);
const TOP = W+OV+.02; let dan = 0; // 0=並んでいる 1=パカっと少し出た 2=飛び出して表紙が向いた
const FT = 13, FY = 28; // 棚は望遠（背がまっすぐ並んで見える）、読む時はふつう
function hikari(m) { const a = cv.clientWidth/cv.clientHeight, yoko = a > 1.15, tv = Math.tan((m === "tana" ? FT : FY)*Math.PI/360); if (m === "tana") { // 上の年と下の選ぶ所に重ならない大きさにする
    const h = cv.clientHeight, yoko2 = a > 1.15 && h < 520, ue = yoko2 ? 56 : h*.09+66, aki = h-ue-(yoko2 ? 48 : 226), s = Math.max(H*1.95/2, 1.56/2/a, H*h/2/aki), z = (h/2-ue-aki/2)*2*s/h; return [V(0, TOP+s/tv, z+.001), V(0, 0, z), s, TOP+s/tv]; }
  const s = Math.max(H*(yoko ? 1.36 : 1.3)/2, W*(yoko ? 2.16 : 1.2)/2/a), d = s/tv, l = .3, x = yoko ? -W/2 : 0; return [V(x, d*Math.cos(l), d*Math.sin(l)), V(x, .08, .03), s, d]; }
function resize() { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix(); if (!camT) camA = hikari(mode === "reading" ? "yomu" : "tana"); dirty = true; }
// 棚での居場所：何も選んでいなければ背が並ぶ。選ぶと、その1冊が背を軸に回って表紙を見せ、ほかは左右によける
function ibasyo(y) { const hh = TALL/2, d = y-era; if (era < 0) return [(y-N2)*SEP-hh, TOP, 0, -Math.PI/2, 0]; // x y z 回り 倒れ
  if (dan === 1) return y === era ? [(y-N2)*SEP-hh-.03, TOP+.34, .035, -1.27, .19] : [(y-N2)*SEP-hh+Math.sign(d)*.035, TOP, 0, -Math.PI/2, 0];
  return y === era ? [-.5, 1.0, 0, -.2, 0] : [(d < 0 ? -.76+(d+1)*SEP : .76+(d-1)*SEP)-hh, TOP, 0, -Math.PI/2, 0]; }
// ばねで動かす。引き抜きは「手前へ→回る」の順、少し行きすぎて止まる
function bane(b, dt) { const p = ibasyo(b.y), q = b.q, v = b.v ||= [0, 0, 0, 0, 0], me = b.y === era; let ugoku = false; if (SIZUKA) { b.q = [...p]; return false; }
  const nuki = me && dan === 2, h = cl((performance.now()-b.t)/1000, 0, 9); for (let n = Math.max(1, Math.ceil(dt/8)), k = dt/n/1000; n > 0; n--) for (let i = 0; i < 5; i++) { let m = p[i], K = me ? 130 : 95, D = me ? 15 : 17;
    if (nuki && h < .26) { if (i === 1) m = TOP+.95; else if (i !== 4) m = i === 3 ? -1.5 : b.x0; } if (nuki && i === 3) { K = 70; D = 12.5; } if (nuki && i === 0) { K = 80; D = 16; } v[i] += ((m-q[i])*K-v[i]*D)*k; q[i] += v[i]*k; }
  for (let i = 0; i < 5; i++) if (Math.abs(p[i]-q[i]) > .0006 || Math.abs(v[i]) > .004) ugoku = true; if (!ugoku) { b.q = [...p]; b.v = null; } return ugoku || nuki && h < .3; }
const oku = (g, q) => { g.position.set(q[0], q[1], q[2]); g.rotation.set(q[4], 0, q[3]); };
function erabu(y, d = 1) { if (mode !== "tana" || !ready) return; if (y !== era) d = Math.min(d, 1); era = y; dan = y < 0 ? 0 : d; if (y >= 0) { const b = tana[y]; b.t = performance.now(); b.x0 = b.q[0]; if (d === 1) setTimeout(() => { if (era === y) botan(); }, 650); } dirty = true; gamen(); }
const osu = y => y === era ? dan === 1 ? erabu(y, 2) : hiraku() : erabu(y); // 1回目パカ、2回目飛び出す、3回目開く
const go = (L, to, dur, fn = ease, lead = 0) => { if (SIZUKA) dur = 1; L.tw = {from:L.p, to, t:performance.now(), dur, fn}; L.leadTo = lead; };
function hiraku() { if (mode !== "tana" || dan < 2 || !ready) return; const t = performance.now(), b = tana[era]; mode = "moving"; hontai(b); const S0 = leaves[0]; S0.map?.dispose(); S0.map = null; // 1枚目の年を、選んだ本に合わせる
  root.visible = true; b.g.visible = false; root.position.copy(b.g.position); root.rotation.z = b.g.rotation.z; zoom = 0; camB = hikari("yomu"); camT = {t, dur:SIZUKA ? 1 : 1500, next:"reading", hirogeru:1}; covT = {from:0, to:1, t:t+(SIZUKA ? 0 : 420), dur:SIZUKA ? 1 : 1150}; gamen(); }
function tojiru() { if (mode !== "reading") return; const n = turned(); $("msg").textContent = ""; mode = "moving"; for (const L of leaves) { if (L.p > 0 && n-L.i <= 3) go(L, 0, 480+50*(n-L.i)); else { L.p = 0; L.tw = null; } }
  setTimeout(() => { const t = performance.now(); camB = hikari("tana"); camT = {t, dur:SIZUKA ? 1 : 1300, next:"tana", hirogeru:0}; covT = {from:1, to:0, t, dur:SIZUKA ? 1 : 850}; dirty = true; }, n ? 560 : 0); gamen(); }
function meku(d) { const n = turned(), L = d > 0 ? leaves[n] : leaves[n-1]; if (mode !== "reading" || !L || (d > 0 && n >= NP-1) || L.tw) return; L.tilt = .22; L.lead = .8; go(L, d > 0 ? 1 : 0, 1100, t => .5-Math.cos(Math.PI*t)/2); }
function tobu(k) { const n = turned(); if (k === n) return; const d = k > n ? 1 : -1; for (const L of leaves) { L.tw = null; L.p = L.i < k ? 1 : 0; } const L = d > 0 ? leaves[k-1] : leaves[k]; L.p = d > 0 ? 0 : 1; L.tilt = .22; L.lead = .8; go(L, d > 0 ? 1 : 0, 900); dirty = true; }
cv.addEventListener("pointerdown", e => { if (!ready || drag) return; cv.setPointerCapture(e.pointerId); drag = {id:e.pointerId, x0:e.clientX, y0:e.clientY, x:e.clientX, t:performance.now(), v:0, L:null, d:0, moved:false}; $("msg").textContent = ""; });
cv.addEventListener("pointermove", e => { if (!drag || e.pointerId !== drag.id) return; const t = performance.now(), dt = Math.max(1, t-drag.t); drag.v = .65*drag.v+.35*(e.clientX-drag.x)/dt; drag.x = e.clientX; drag.t = t; const tx = e.clientX-drag.x0;
  if (Math.abs(tx) > 7) drag.moved = true; if (mode !== "reading" || !drag.moved) return;
  if (!drag.L) { const n = turned(); if (tx < 0 && n < NP-1) { drag.L = leaves[n]; drag.d = 1; } else if (tx > 0 && n > 0) { drag.L = leaves[n-1]; drag.d = -1; } else return; Object.assign(drag.L, {tw:null, leadTo:1, tilt:cl((drag.y0/cv.clientHeight-.5)*2, -1, 1)*.5}); }
  const pw = Math.min(cv.clientWidth, cv.clientHeight*.7)*1.05; drag.L.p = cl(drag.d > 0 ? -tx/pw : 1-tx/pw, 0, 1); });
const RC = new THREE.Raycaster();
const end = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (mode === "tana") { if (d.moved && Math.abs(d.x-d.x0) > 30) return erabu(era < 0 ? Math.floor(N2) : cl(era+(d.x < d.x0 ? 1 : -1), 0, TOSI.length-1)); RC.setFromCamera({x:d.x/cv.clientWidth*2-1, y:1-d.y0/cv.clientHeight*2}, cam); const h = RC.intersectObjects(tana.map(b => b.g))[0]; if (!h) return D ? 0 : erabu(-1); return osu(h.object.userData.y); } if (mode !== "reading") return;
  if (d.L) { const to = e.type === "pointercancel" ? (d.d > 0 ? 0 : 1) : d.d > 0 ? +(d.L.p > .3 || d.v < -.35) : +(d.L.p > .7 && d.v < .35); return go(d.L, to, 300+460*Math.abs(to-d.L.p), out); }
  if (!d.moved) { const i = leaves.some(L => L.tw) ? -1 : osita(d.x0, d.y0); if (i >= 0) return void ookii(i); }
  if (!d.moved) meku(d.x0 < cv.clientWidth*.3 ? -1 : 1); };
cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
addEventListener("keydown", e => { if (O) { if (e.key === "Escape") toji2(); else if (e.key === "ArrowRight") tugi(1); else if (e.key === "ArrowLeft") tugi(-1); return; } if (!$("zen").hidden) { if (e.key === "Escape") $("zen").hidden = true; return; } if (e.target.tagName === "BUTTON" && (e.key === "Enter" || e.key === " ")) return; const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (mode === "tana") { if (d) erabu(era < 0 ? 0 : cl(era+d, 0, TOSI.length-1)); else if (era >= 0 && (e.key === "Enter" || e.key === " ")) osu(era); else if (e.key === "Escape" && !D) erabu(-1); } else if (d) meku(d); else if (e.key === "Escape") tojiru(); }, {signal:AC.signal});
addEventListener("resize", resize, {signal:AC.signal});

// ---- 画面の文字とボタン ----
let kazuT = "";
const kaki = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
function gamen() { const n = turned(), yomu = mode === "reading", deta = mode === "tana" && dan === 2; $("ue").hidden = !yomu; $("dai").hidden = mode !== "tana"; $("hyosi").hidden = !deta; $("senE").hidden = ima !== "c"; $("kazu").hidden = !(yomu || mode === "tana" && !deta);
  kaki("dai", D ? D.dai : era >= 0 ? TOSI[era]+"年" : "家族のアルバム"); const s = page[n-1]?.sya; kaki("kazu", D?.pg && yomu && n > 0 ? n <= page.length ? `${n}ページ` : "" : yomu && n === 1 && !mita ? "写真を押すと、大きく見えます" : !yomu ? dan ? "もう一度押すと、飛び出します" : "背を押してください" : n === 0 ? "左へなぞると、めくれます" : !s?.length ? "" : `${s[0].i+1}${s.length > 1 ? "〜"+(s.at(-1).i+1) : ""} / ${KAZU}枚`); }
const suteT = m => m.map?.dispose();
const akari = m => { const a = ima === "a" || ima === "o" && D.te === "su"; m.roughness = ima === "o" && D.te === "tu" ? .42 : .9; m.emissiveMap = a ? m.map : null; m.emissive.set(a ? 0xcdcdcd : 0); m.color.set(a ? 0x8c8c8c : 0xffffff); m.toneMapped = !a; }; // すける表紙は、中の紙と同じ明るさに見せる
function kiseru() { for (const b of tana) { suteT(b.o); suteT(b.s); b.o.map = tex(omoteE(ima, b.y)); b.s.map = tex(seE(ima, b.y)); akari(b.o); b.o.needsUpdate = b.s.needsUpdate = true; b.b.color.set(ima === "b" || ima === "o" && D.te !== "su" ? NUNO[b.y] : "#fbfbfa"); }
  for (const b of $("eranda").children) b.setAttribute("aria-pressed", b.dataset.k === ima); for (const b of $("senE").children) b.setAttribute("aria-pressed", b.dataset.k === sen); const L = leaves[NP-1]; if (L.g) kaku(L); dirty = true; gamen(); D?.kaeta?.(ima, sen); }
function hontai(b) { hyo.map = b.o.map; akari(hyo); seM.map = b.s.map; hyo.needsUpdate = seM.needsUpdate = true; board.color.copy(b.b.color); }
function botan() { $("eranda").replaceChildren(...Object.entries(HYOSI).map(([k, h]) => { const b = document.createElement("button"), c = omoteE(k, Math.max(era, 0)), [d, g] = mk(104, 148); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, 104, 148); b.dataset.k = k; b.setAttribute("aria-pressed", k === ima); b.ariaLabel = `表紙：${h.na}`; b.append(d); b.onclick = () => { ima = k; kiseru(); }; return b; }));
  $("senE").replaceChildren(...SEN.map(([k, na]) => { const b = document.createElement("button"); b.dataset.k = k; b.setAttribute("aria-pressed", k === sen); b.textContent = na; b.onclick = () => { sen = k; botan(); kiseru(); }; return b; })); }
$("modoru").onclick = tojiru; $("hira").onclick = hiraku;
$("itiran").onclick = () => { $("zen").hidden = false; $("toji").focus(); }; $("toji").onclick = () => { $("zen").hidden = true; };
$("soudan").onclick = () => { if (D) return D.soudan?.(); $("msg").textContent = "見本なので、まだつながりません。本番では、お店のLINEなどが開きます。"; };
$("g").append(...MUKI.map((m, i) => { const b = document.createElement("button"); b.ariaLabel = `${i+1}枚目へ`; b.className = m; if (D) b.style.backgroundImage = `url(${D.e["small.jpg"]})`; b.style.backgroundPosition = m === "T" ? `${(i%12*96+1)/(1152-62)*100}% ${(Math.floor(i/12)*96+1)/(480-94)*100}%` : `${(i%12*96+1)/(1152-94)*100}% ${(Math.floor(i/12)*96+1)/(480-62)*100}%`; b.onclick = () => { $("zen").hidden = true; tobu(1+page.findIndex(p => p.sya.some(s => s.i === i))); }; return b; }));

// 写真を押すと、その1枚が本から浮いて大きくなる。影も折り目もない、写真そのもの
const oo = document.createElement("div"); oo.id = "ookii"; oo.hidden = true; oo.innerHTML = '<style>#ookii{position:fixed;inset:0;z-index:8;touch-action:none;cursor:pointer}#ookii .siro{position:absolute;inset:0;background:#fff;opacity:0}#ookii .waku{position:absolute;overflow:hidden;will-change:transform}#ookii img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none;-webkit-touch-callout:none}#ookii button{position:absolute;top:8px;right:16px;padding:0 6px}#ookii p{position:absolute;left:0;right:0;bottom:18px;margin:0;text-align:center;font-size:14px;color:#4b4a47;pointer-events:none;transition:opacity .2s}#ookii.yoru p,#ookii.yoru button{opacity:0;pointer-events:none}#c:focus{outline:none}.dekai #ue,.dekai #kazu,.dekai #modoruH,.dekai #soudan{visibility:hidden}#ookii:not(.deta) p,#ookii:not(.deta) button{opacity:0;pointer-events:none}</style><div class="siro"></div><div class="waku"><img alt="" draggable="false"></div><p></p><button>本へ戻る</button>';
cv.parentNode.append(oo); const siro = oo.querySelector(".siro"), waku = oo.querySelector(".waku"), oimg = oo.querySelector("img"), okazu = oo.querySelector("p"), OE = "cubic-bezier(.22,.8,.24,1)"; let O = null, mita = false; const yubi = new Map();
const wakuR = i => { const k = page.findIndex(p => p.sya.some(s => s.i === i)), [x, y, w, h] = page[k].sya.find(s => s.i === i).w, t = takasa(leaves[k+1]), ps = [[x, y], [x+w, y], [x, y+h], [x+w, y+h]].map(([a, b]) => { P3.set(a+root.position.x, t(a), b-H/2).project(cam); return [(P3.x+1)/2*cv.clientWidth, (1-P3.y)/2*cv.clientHeight]; }), X = ps.map(p => p[0]), Y = ps.map(p => p[1]), l = Math.min(...X), u = Math.min(...Y); return [l, u, Math.max(...X)-l, Math.max(...Y)-u]; };
const zenR = (w, h) => { const A = cv.clientWidth, B = cv.clientHeight, s = Math.min(A/w, (B-116)/h); return [(A-w*s)/2, (B-h*s)/2, w*s, h*s]; };
const st = ([l, t, w, h]) => ({left:l+"px", top:t+"px", width:w+"px", height:h+"px", transform:"none"}), oku2 = () => { oo.classList.toggle("yoru", O.z > 1.02); waku.style.transform = `translate(${O.x}px,${O.y}px) scale(${O.z})`; };
const ugokasu = (el, a, b, ms, e = OE) => { const an = el.animate([a, b], {duration:SIZUKA ? 1 : ms, easing:e, fill:"none"}); Object.assign(el.style, b); return an.finished.catch(() => {}); };
const iroH = i => { const s = page.flatMap(p => p.sya).find(s => s.i === i); return s ? iroF({w:s.siro, l:s.l}) : ""; };
async function ookii(i) { if (O) return; O = {i, x:0, y:0, z:1, isogi:true}; mita = true; let im; try { im = await li(syasin(i)); } catch { O = null; return; } oimg.src = im.src; oimg.style.filter = iroH(i); oimg.alt = `${i+1}枚目の写真`; okazu.textContent = `${i+1} / ${KAZU}枚`; oo.hidden = false; cv.parentNode.classList.add("dekai"); setTimeout(() => { if (O) oo.classList.add("deta"); }, 260); O.r = zenR(im.width, im.height); ugokasu(siro, {opacity:0}, {opacity:1}, 380, "ease"); await ugokasu(waku, st(wakuR(i)), st(O.r), 520); O.isogi = false; oo.querySelector("button").focus({preventScroll:true}); }
async function tugi(d) { const i = O.i+d; if (O.isogi) return; if (i < 0 || i >= KAZU) return modosu(); oo.classList.remove("yoru"); O.isogi = true; const A = cv.clientWidth, ima = waku.style.transform; const [im] = await Promise.all([li(syasin(i)).catch(() => null), ugokasu(waku, {transform:ima}, {transform:`translate(${-d*A}px,0)`}, 200, "ease-in")]); if (im) { O.i = i; oimg.src = im.src; oimg.style.filter = iroH(i); oimg.alt = `${i+1}枚目の写真`; okazu.textContent = `${i+1} / ${KAZU}枚`; O.r = zenR(im.width, im.height); } O.x = O.y = 0; O.z = 1; Object.assign(waku.style, st(O.r)); await ugokasu(waku, {transform:`translate(${(im ? d : -d)*A}px,0)`}, {transform:"none"}, 320); O.isogi = false; }
function modosu() { O.isogi = true; oo.classList.remove("yoru"); O.x = O.y = 0; O.z = 1; ugokasu(waku, {transform:waku.style.transform || "none"}, {transform:"none"}, 240).then(() => { O.isogi = false; }); }
async function toji2() { if (!O || O.isogi) return; oo.classList.remove("deta"); oo.classList.remove("yoru"); O.isogi = true; const k = 1+page.findIndex(p => p.sya.some(s => s.i === O.i)); if (k !== turned()) { for (const L of leaves) { L.tw = L.wob = null; L.p = L.i < k ? 1 : 0; } dirty = true; await new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 400); }); }
  const b = waku.getBoundingClientRect(); ugokasu(siro, {opacity:siro.style.opacity || 1}, {opacity:0}, 360, "ease"); await ugokasu(waku, st([b.left, b.top, b.width, b.height]), st(wakuR(O.i)), 420); oo.hidden = true; cv.parentNode.classList.remove("dekai"); O = null; yubi.clear(); dirty = true; cv.focus({preventScroll:true}); }
const kagiri = () => { const [, , w, h] = O.r, mx = Math.max(0, (w*O.z-cv.clientWidth)/2), my = Math.max(0, (h*O.z-cv.clientHeight)/2); O.x = cl(O.x, -mx, mx); O.y = cl(O.y, -my, my); };
const yose = (z, cx, cy) => { z = cl(z, 1, 5); const a = cx-cv.clientWidth/2, b = cy-cv.clientHeight/2, k = z/O.z; O.x = a-(a-O.x)*k; O.y = b-(b-O.y)*k; O.z = z; };
oo.addEventListener("pointerdown", e => { if (!O || O.isogi || e.target.tagName === "BUTTON" || yubi.size > 1) return; oo.setPointerCapture(e.pointerId); yubi.set(e.pointerId, [e.clientX, e.clientY]); if (yubi.size === 1) O.s = {x0:e.clientX, y0:e.clientY, t:performance.now(), px:O.x, py:O.y, ugo:false, futa:false}; else { const [a, b] = [...yubi.values()]; O.s.futa = O.s.ugo = true; O.s.d = Math.hypot(a[0]-b[0], a[1]-b[1]); if (O.z === 1) O.x = O.y = 0; siro.style.opacity = 1; } });
oo.addEventListener("pointermove", e => { if (!O?.s || O.isogi || !yubi.has(e.pointerId)) return; const m = yubi.get(e.pointerId), S = O.s, [ox, oy] = m; m[0] = e.clientX; m[1] = e.clientY; if (yubi.size === 2) { const [a, b] = [...yubi.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]); O.x += (e.clientX-ox)/2; O.y += (e.clientY-oy)/2; yose(O.z*d/Math.max(1, S.d), (a[0]+b[0])/2, (a[1]+b[1])/2); S.d = d; return oku2(); }
  const dx = e.clientX-S.x0, dy = e.clientY-S.y0; if (!S.ugo && Math.hypot(dx, dy) < 8) return; S.ugo = true; if (O.z > 1.02) { O.x += e.clientX-ox; O.y += e.clientY-oy; kagiri(); } else if (!S.futa) { S.muki ||= Math.abs(dx) > Math.abs(dy) ? "x" : "y"; O.x = S.muki === "x" ? dx : 0; O.y = S.muki === "y" ? Math.max(0, dy) : 0; siro.style.opacity = 1-cl(O.y/600, 0, .6); } oku2(); });
const hanasu = e => { if (!O?.s || !yubi.delete(e.pointerId) || yubi.size) return; const S = O.s, v = performance.now()-S.t; O.s = null; if (O.isogi) return; if (e.type === "pointercancel") { siro.style.opacity = 1; return modosu(); } if (!S.ugo) return O.z > 1.02 ? modosu() : toji2(); if (O.z > 1.02) { const z = waku.style.transform; kagiri(); oku2(); return void waku.animate([{transform:z}, {transform:waku.style.transform}], {duration:180, easing:"ease-out"}); }
  if (S.futa) return modosu(); const dx = e.clientX-S.x0; if (S.muki === "y") { if (O.y > 90 || O.y > 40 && v < 250) return toji2(); siro.style.opacity = 1; return modosu(); } if (Math.abs(dx) > cv.clientWidth*.2 || Math.abs(dx) > 30 && v < 280) return tugi(dx < 0 ? 1 : -1); modosu(); };
oo.addEventListener("pointerup", hanasu); oo.addEventListener("pointercancel", hanasu); oo.querySelector("button").onclick = toji2;
oo.addEventListener("wheel", e => { e.preventDefault(); if (!O || O.isogi) return; yose(O.z*Math.exp(-e.deltaY*.004), e.clientX, e.clientY); kagiri(); oku2(); }, {passive:false});
// 押した所にある写真の番号。紙の外側のふちは、めくるために空けておく
function osita(x, y) { const n = turned(), L = leaves[n], p = page[n-1]; if (!p || !L || x < cv.clientWidth*.07 || x > cv.clientWidth*.93) return -1; RC.setFromCamera({x:x/cv.clientWidth*2-1, y:1-y/cv.clientHeight*2}, cam); const h = RC.intersectObject(L.ms[0])[0]; if (!h) return -1; const u = h.uv.x, v = (1-h.uv.y)*H; return p.sya.find(({w:[a, b, c, d]}) => u >= a && u <= a+c && v >= b && v <= b+d)?.i ?? -1; }

const P3 = V(0, 0, 0), utusu = (x, z) => { P3.set(x-W/2, CT+T, z).project(cam); return [(P3.x+1)/2*cv.clientWidth, (1-P3.y)/2*cv.clientHeight]; };
const sotto = (a, b, k) => a+(b-a)*k; let mae = 0;
function frame(now) { if (owari) return; requestAnimationFrame(frame); let mv = !!drag || dirty; dirty = false; let ps = camA; const dt = Math.min(50, now-mae); mae = now;
  if (camT) { const t = cl((now-camT.t)/camT.dur, 0, 1), e = ease(t); ps = [camA[0].clone().lerp(camB[0], e), camA[1].clone().lerp(camB[1], e), sotto(camA[2], camB[2], e), sotto(camA[3], camB[3], e)]; zoom = camT.hirogeru ? e : 1-e; mv = true; if (t >= 1) { mode = camT.next; camA = camB; camT = null; if (mode === "tana") { root.visible = false; tana[era].g.visible = true; } gamen(); } }
  if (mode === "reading") zoom = 1;
  for (const b of tana) { if (mode === "tana" && bane(b, dt)) mv = true; oku(b.g, b.q); if (b.y !== era) { b.g.visible = zoom < .98; b.g.position.x += (b.y < era ? -1 : 1)*zoom*1.8; } }
  if (root.visible) { const q = tana[era].q; oku(root, [sotto(q[0], -W/2, zoom), sotto(q[1], 0, zoom), 0, q[3]*(1-zoom), 0]); }
  yukaM.opacity = 0; boka.visible = zoom > .01; boka.material.opacity = zoom*zoom; boka.scale.x = 1+coverP; boka.position.x = root.position.x+W/2-coverP*W/2;
  if (covT) { const t = cl((now-covT.t)/covT.dur, 0, 1); coverP = covT.from+(covT.to-covT.from)*ease(t); if (t >= 1) covT = null; mv = true; }
  for (const L of leaves) { if (Math.abs(L.lead-L.leadTo) > .002) { L.lead += (L.leadTo-L.lead)*(L.leadTo < L.lead ? .08 : .3); mv = true; }
    if (L.tw) { const t = cl((now-L.tw.t)/L.tw.dur, 0, 1); L.p = L.tw.from+(L.tw.to-L.tw.from)*L.tw.fn(t); if (t >= 1) { if (Math.abs(L.tw.to-L.tw.from) > .3) L.wob = {t:now, s:L.tw.to ? -1 : 1}; L.p = L.tw.to; L.tw = null; } mv = true; } if (L.wob) mv = true; }
  if (!mv) return; const n = turned(), moving = L => !!(L.p > 0 && L.p < 1 || L.wob); // three は undefined を「見える」と読むので、必ず真偽にする
  for (const L of leaves) { const q = L.i-n, on = root.visible && ((q >= -2 && q <= 1) || moving(L)); L.ms.forEach(m => { m.visible = on; }); if (q >= -2 && q <= 2 || on) { if (!L.map) kaku(L); } else suteru(L); }
  cover.rotation.z = coverP*Math.PI; se.rotation.z = coverP*Math.PI/2; se.visible = coverP < .999;
  const vis = leaves.filter(L => L.ms[1].visible); vis.filter(L => !moving(L)).reverse().forEach(L => shape(L, now)); vis.filter(moving).forEach(L => shape(L, now));
  const r = leaves.find(L => L.p < .001 && !L.tw), l = leaves.findLast(L => L.p > .999 && !L.tw);
  tabaK(migi, 1, r, r ? yR(r.i) : CT); tabaK(hidari, -1, l, l ? yL(l.i) : CT);
  cam.position.copy(ps[0]); cam.fov = Math.atan(ps[2]/ps[3])*360/Math.PI; cam.near = Math.max(.3, ps[3]-3); cam.far = ps[3]+12; cam.updateProjectionMatrix(); cam.lookAt(ps[1]); book.updateWorldMatrix(true, false); book.worldToLocal(leaves[0].f.uniforms.me.value.copy(cam.position)); R.render(scene, cam); gamen();
  const sd = $("soudan"); sd.hidden = !((!D || D.soudan) && mode === "reading" && n === NP-1 && !leaves.some(moving)); if (!sd.hidden) { const a = utusu(.09, H*(.815-.5)), b = utusu(.62, H*(.905-.5)); sd.style.cssText = `left:${a[0]}px;top:${a[1]}px;width:${b[0]-a[0]}px;height:${Math.max(44, b[1]-a[1])}px`; } }

try { await jiY(page, 3000); await Promise.race([Promise.all([400, 500].map(w => document.fonts.load(`${w} 40px "Zen Kaku Gothic New"`, MISE+HI+"年"))), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
  let e; [small, ...e] = await Promise.all(["small.jpg", ...EH].map(n => li(D?.e[n] || n))); EH.forEach((n, i) => { EE[n] = e[i]; }); await p1E();
  botan(); kiseru(); for (const b of tana) { b.q = [...ibasyo(b.y)]; oku(b.g, b.q); } resize(); ready = true; gamen(); $("load").classList.add("done"); requestAnimationFrame(frame); window.__hon = {ookii, wakuR, get O() { return O; }, page, leaves, tobu, turned, erabu, get mode() { return mode; }, stop() { owari = true; AC.abort(); R.dispose(); R.forceContextLoss(); }}; if (D) { erabu(0); erabu(0, 2); }
  for (let i = 0; i < KAZU; i++) { if (owari) break; await li(syasin(i)).catch(() => {}); } // 残りは裏で少しずつ読んでおく
} catch (e) { console.error(e); $("load").textContent = "写真を読み込めませんでした。開き直してください。"; }
