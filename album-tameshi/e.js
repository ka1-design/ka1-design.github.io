// ページの見た目の決まり。編集の画面・本・ファイルの3か所が、同じ数字から描く
// s＝枠の中の写真 {p, dx, dy, z（大きさ）, r（傾き・度）, w（白黒）, l（明るさ -1〜1）, lg（ロゴ）, n（ロゴの色 w白 k黒）, b（ふちのぼかし 0〜1）, m（形）, o（うすさ 0〜1）}
// t＝文字 {x, y, s（大きさ）, v（言葉）, c（色）, al（0左 .5中 1右）, f（g ゴシック／m 明朝）, tate}
export const PH = 1.42, KATATI = [["", "四角"], ["kado", "角を丸く"], ["maru", "丸"], ["arch", "アーチ"], ["heart", "ハート"]], JI = {g:'"Zen Kaku Gothic New","Hiragino Sans",sans-serif', m:'"Zen Old Mincho","Hiragino Mincho ProN",serif'};
const D = Math.PI/180;
export function ire(iw, ih, A, B, s) { const t = (s.r || 0)*D, c = Math.cos(t), n = Math.sin(t), bw = A*Math.abs(c)+B*Math.abs(n), bh = A*Math.abs(n)+B*Math.abs(c), k = Math.max(bw/iw, bh/ih)*(s.z || 1), W = iw*k, H = ih*k, sx = (W-bw)/2, sy = (H-bh)/2, mx = sx*(s.dx || 0), my = sy*(s.dy || 0); return {W, H, sx, sy, ox:mx*c-my*n, oy:mx*n+my*c}; }
// 形は点の並び（0〜1）
export function ten(m, A, B) { const o = [], N = 72; if (m === "maru") for (let i = 0; i < N; i++) o.push([.5+.5*Math.cos(i/N*2*Math.PI), .5+.5*Math.sin(i/N*2*Math.PI)]);
  else if (m === "arch") { const h = Math.min(.5*A/B, .6); for (let i = 0; i <= 40; i++) { const a = Math.PI*(1+i/40); o.push([.5+.5*Math.cos(a), h+h*Math.sin(a)]); } o.push([1, 1], [0, 1]); }
  else if (m === "kado") { const r = .07*Math.min(A, B), x = r/A, y = r/B; [[1-x, y, -90], [1-x, 1-y, 0], [x, 1-y, 90], [x, y, 180]].forEach(([cx, cy, a]) => { for (let i = 0; i <= 9; i++) o.push([cx+x*Math.cos((a+i*10)*D), cy+y*Math.sin((a+i*10)*D)]); }); }
  else if (m === "heart") for (let i = 0; i < N; i++) { const a = i/N*2*Math.PI, x = 16*Math.sin(a)**3, y = 13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a); o.push([.5+x/32, (11.93-y)/28.93]); }
  return o; }
const fuchi = (b, A, B) => { const f = b*.45*Math.min(A, B); return [f/A, f/B]; };
export const iroF = s => [s.n ? `brightness(0)${s.n === "w" ? " invert(1)" : ""}` : "", s.w ? "grayscale(1)" : "", s.l ? `brightness(${1+s.l*.5})` : ""].filter(Boolean).join(" ");
// 画面用：枠と写真の見た目（A,B は枠の幅と高さ）
export function kazaru(f, i, iw, ih, A, B, s) { const {W, H, ox, oy} = ire(iw, ih, A, B, s); i.style.cssText = `width:${W/A*100}%;height:${H/B*100}%;left:${((A-W)/2+ox)/A*100}%;top:${((B-H)/2+oy)/B*100}%`; if (s.r) i.style.transform = `rotate(${s.r}deg)`; const q = iroF(s); if (q) i.style.filter = q;
  const c = s.m ? ten(s.m, A, B) : null; f.style.clipPath = c?.length ? `polygon(${c.map(([x, y]) => `${(x*100).toFixed(2)}% ${(y*100).toFixed(2)}%`).join()})` : ""; f.style.opacity = s.o ? 1-s.o*.9 : ""; let m = "";
  if (s.b) { if (s.m === "maru") m = `radial-gradient(closest-side,#000 ${100-s.b*90}%,transparent)`; else { const [x, y] = fuchi(s.b, A, B).map(v => v*100); m = `linear-gradient(90deg,transparent,#000 ${x}%,#000 ${100-x}%,transparent),linear-gradient(transparent,#000 ${y}%,#000 ${100-y}%,transparent)`; } }
  f.style.webkitMaskImage = f.style.maskImage = m; f.style.webkitMaskComposite = m ? "source-in" : ""; f.style.maskComposite = m ? "intersect" : ""; }
const okina = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext("2d", {willReadFrequently:true})]; };
// 絵に描く用。X,Y,A,B は画素
export function egaku(g, im, s, X, Y, A, B) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
  if (!(s.r || s.w || s.l || s.b || s.m || s.o || s.n)) { const t = Math.max(A/iw, B/ih)*(s.z || 1); return g.drawImage(im, (iw-A/t)/2*(1-(s.dx || 0)), (ih-B/t)/2*(1-(s.dy || 0)), A/t, B/t, X, Y, A, B); }
  const {W, H, ox, oy} = ire(iw, ih, A, B, s), [c, q] = okina(A, B); q.imageSmoothingQuality = "high"; q.translate(A/2+ox, B/2+oy); q.rotate((s.r || 0)*D); q.drawImage(im, -W/2, -H/2, W, H); q.setTransform(1, 0, 0, 1, 0, 0); if (s.n) { q.globalCompositeOperation = "source-in"; q.fillStyle = s.n === "w" ? "#fff" : "#000"; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = "source-over"; }
  if (s.w || s.l) { const d = q.getImageData(0, 0, c.width, c.height), u = d.data, l = 1+(s.l || 0)*.5; for (let i = 0; i < u.length; i += 4) { if (s.w) u[i] = u[i+1] = u[i+2] = .2126*u[i]+.7152*u[i+1]+.0722*u[i+2]; if (s.l) { u[i] *= l; u[i+1] *= l; u[i+2] *= l; } } q.putImageData(d, 0, 0); }
  q.globalCompositeOperation = "destination-in"; if (s.m) { const t = ten(s.m, A, B); if (t.length) { q.beginPath(); t.forEach(([x, y]) => q.lineTo(x*A, y*B)); q.fill(); } }
  if (s.b) { const st = (r, v) => { r.addColorStop(0, "#0000"); r.addColorStop(v, "#000"); r.addColorStop(1-v, "#000"); r.addColorStop(1, "#0000"); q.fillStyle = r; q.fillRect(0, 0, c.width, c.height); }; if (s.m === "maru") { q.save(); q.scale(A/2, B/2); const r = q.createRadialGradient(1, 1, 0, 1, 1, 1); r.addColorStop(Math.max(0, 1-s.b*.9), "#000"); r.addColorStop(1, "#0000"); q.fillStyle = r; q.fillRect(0, 0, 2, 2); q.restore(); } else { const [x, y] = fuchi(s.b, A, B); st(q.createLinearGradient(0, 0, A, 0), x); st(q.createLinearGradient(0, 0, 0, B), y); } }
  g.save(); g.globalAlpha = s.o ? 1-s.o*.9 : 1; g.drawImage(c, X, Y, A, B); g.restore(); c.width = c.height = 0; }
// ==== 文字 ====
const GYO = 1.5; export const moziF = (t, px) => `400 ${px}px ${JI[t.f] || JI.g}`;
export function mojiD(t) { const d = document.createElement("span"); d.className = "moji"; d.textContent = t.v; d.style.cssText = `position:absolute;left:${t.x*100}%;top:${t.y/PH*100}%;white-space:pre;line-height:${GYO};font-weight:400;transform:translateX(${-t.al*100}%)`; d.style.fontSize = t.s*100+"cqw"; d.style.fontFamily = JI[t.f] || JI.g; d.style.color = t.c; d.style.textAlign = ["left", "center", "right"][Math.round(t.al*2)] || "left"; if (t.tate) d.style.writingMode = "vertical-rl"; return d; }
const MAWASU = "ー―‐-–—…‥〜～「」『』（）()【】〈〉《》＝=：:｜", KUTEN = "、。，．", TIISAI = "ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ";
export function mojiK(g, t, W) { const px = t.s*W, l = String(t.v).split("\n"); g.save(); g.font = moziF(t, px); g.fillStyle = t.c; g.textBaseline = "alphabetic"; const M = g.measureText("永"), as = M.fontBoundingBoxAscent ?? px*.88, de = M.fontBoundingBoxDescent ?? px*.12, x = t.x*W, y = t.y*W;
  if (!t.tate) { const w = l.map(v => g.measureText(v).width), m = Math.max(...w); l.forEach((v, i) => g.fillText(v, x-t.al*m+t.al*(m-w[i]), y+i*GYO*px+(GYO*px-as-de)/2+as)); g.restore(); return; }
  const okuri = c => /[\u0000-\u00ff]/.test(c) ? g.measureText(c).width : px, ta = l.map(v => [...v].reduce((a, c) => a+okuri(c), 0)), mt = Math.max(...ta), mw = l.length*GYO*px; g.textAlign = "center";
  l.forEach((v, i) => { const cx = x-t.al*mw+mw-(i+.5)*GYO*px; let yy = y+t.al*(mt-ta[i]); for (const c of v) { const o = okuri(c), cy = yy+o/2; g.save(); g.translate(cx, cy); if (/[\u0021-\u00ff]/.test(c) || MAWASU.includes(c)) g.rotate(Math.PI/2); else if (KUTEN.includes(c)) g.translate(px*.58, -px*.58); else if (TIISAI.includes(c)) g.translate(px*.1, -px*.1); g.fillText(c, 0, (as-de)/2); g.restore(); yy += o; } }); g.restore(); }
// ページ1枚を描く。sya＝[[絵, s, [x,y,w,h]]]、W は幅の画素
export function pageK(g, bg, sya, t, W) { g.fillStyle = "#fff"; g.fillRect(0, 0, W, W*PH); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, W*PH); } g.imageSmoothingQuality = "high"; for (const [im, s, [x, y, w, h]] of sya) if (im) egaku(g, im, s, x*W, y*W, w*W, h*W); for (const q of t || []) mojiK(g, q, W); }
// 使っている文字だけ、字の形を取りよせる
let minT = false; export async function jiY(pages, ms = 4000) { const l = pages.flatMap(g => g.t || []); if (!l.length) return; if (!minT && l.some(t => t.f === "m")) { minT = true; const k = document.createElement("link"); k.rel = "stylesheet"; k.href = "https://fonts.googleapis.com/css2?family=Zen+Old+Mincho&display=swap"; await new Promise(r => { k.onload = k.onerror = r; document.head.append(k); setTimeout(r, ms); }); } await Promise.race([Promise.all(l.map(t => document.fonts.load(moziF(t, 40), t.v))).catch(() => {}), new Promise(r => setTimeout(r, ms))]); }
