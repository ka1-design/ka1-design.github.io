// できたアルバムを、1つのファイル（PDF）にして送る・受け取って開く
// PDFなので、LINEで届いたらそのまま見られる。中に元の写真と並べ方も入っていて、編集ページで開くと、めくれる本に戻る
const SIRUSI = "%FUDEATO-ALBUM-1\n", E = new TextEncoder(), lat = u => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i+8192)); return s; };
const jpg = (c, q) => new Promise((ok, ng) => c.toBlob(b => b ? ok(b) : ng(new Error("e")), "image/jpeg", q)), naka = async b => new Uint8Array(await b.arrayBuffer());
// e：ページごとの絵（canvas を返す関数の列）、doc：並べ方、foto：[{id, w, h, blob}]
export async function tutumu(e, doc, foto, susumu) {
  const kata = [], iti = [0], sasi = []; let n = 0; const oku = x => { const u = typeof x === "string" ? E.encode(x) : x; kata.push(u); n += u.length; }, mono = (i, ...x) => { iti[i] = n; oku(`${i} 0 obj\n`); x.forEach(oku); oku("\nendobj\n"); };
  oku("%PDF-1.4\n%\u00e2\u00e3\n"); const kid = e.map((_, i) => `${4+i*3} 0 R`).join(" ");
  mono(1, "<</Type/Catalog/Pages 2 0 R>>"); mono(2, `<</Type/Pages/Count ${e.length}/Kids[${kid}]>>`);
  for (let i = 0; i < e.length; i++) { susumu?.(i+1, e.length); const c = await e[i](), W = c.width, H = c.height, j = await jpg(c, .8), b = await naka(j), k = 4+i*3, w = 500, h = Math.round(500*H/W), t = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`; c.width = c.height = 0; sasi.push(j);
    mono(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${k+1} 0 R>>>>/Contents ${k+2} 0 R>>`); mono(k+1, `<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`, b, "\nendstream"); mono(k+2, `<</Length ${t.length}>>\nstream\n${t}\nendstream`); }
  const f = await Promise.all(foto.map(x => naka(x.blob))), atama = E.encode(JSON.stringify({doc, foto:foto.map(({id, w, h}, i) => ({id, w, h, n:f[i].length}))})), s = E.encode(SIRUSI+String(atama.length).padStart(9, "0")+"\n");
  mono(3, `<</Length ${s.length+atama.length+f.reduce((a, x) => a+x.length, 0)}>>\nstream\n`, s, atama, ...f, "\nendstream");
  const x = n, m = iti.length; oku(`xref\n0 ${m}\n0000000000 65535 f \n${iti.slice(1).map(v => String(v).padStart(10, "0")+" 00000 n \n").join("")}trailer\n<</Size ${m}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`);
  return Object.assign(new Blob(kata, {type:"application/pdf"}), {e:sasi}); }
export async function hiraku(file) { // 送られたファイルでなければ null
  const u = await naka(file), g = E.encode(SIRUSI); let p = -1; for (let i = u.length-g.length; i >= 0; i--) { if (u[i] !== 37) continue; let j = 1; while (j < g.length && u[i+j] === g[j]) j++; if (j === g.length) { p = i; break; } } if (p < 0) return null;
  let q = p+g.length; const l = +lat(u.subarray(q, q+9)); q += 10; const d = JSON.parse(new TextDecoder().decode(u.subarray(q, q+l))); q += l; for (const f of d.foto) { if (q+f.n > u.length) throw new Error("tarinai"); f.blob = new Blob([u.subarray(q, q+f.n)], {type:"image/jpeg"}); q += f.n; } return d; }
