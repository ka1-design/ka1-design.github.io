// 60枚を自動で並べる型。写真の順番は変えず、縦(T)と横(Y)の並びを見て、1ページに1〜4枚ずつ割りふる
// 数字は、紙の幅を1とした [左, 上, 幅, 高さ]。紙の高さは1.42
export const KATA = {
  T:   [["いっぱい", 1.0, [[0, 0, 1, 1.42]]], ["余白", 1.15, [[.2, .23, .6, .9]]]],
  Y:   [["横いっぱい", 1.0, [[0, .36, 1, .667]]], ["余白", 1.25, [[.1, .42, .8, .533]]]],
  TT:  [["ななめ", 1.0, [[.08, .14, .4, .6], [.52, .68, .4, .6]]]],
  YY:  [["上下", 1.0, [[.1, .145, .8, .533], [.1, .742, .8, .533]]]],
  TY:  [["ななめ", 1.0, [[.08, .12, .48, .72], [.32, .9, .6, .4]]]],
  YT:  [["ななめ", 1.0, [[.08, .12, .6, .4], [.44, .58, .48, .72]]]],
  TTT: [["大1小2", 1.0, [[.08, .305, .54, .81], [.66, .305, .257, .385], [.66, .73, .257, .385]]]],
  TYY: [["大1小2", 1.0, [[.08, .12, .56, .84], [.08, 1.0, .4, .267], [.52, 1.0, .4, .267]]]],
  YTT: [["大1小2", 1.0, [[.08, .11, .84, .56], [.08, .71, .4, .6], [.52, .71, .4, .6]]]],
  TTY: [["大1小2", 1.0, [[.08, .11, .4, .6], [.52, .11, .4, .6], [.08, .75, .84, .56]]]],
  YYY: [["三段", 1.2, [[.22, .1, .56, .373], [.22, .513, .56, .373], [.22, .926, .56, .373]]]],
  TTTT:[["四つ", 1.3, [[.1, .13, .38, .57], [.52, .13, .38, .57], [.1, .74, .38, .57], [.52, .74, .38, .57]]]],
};
// 同じ形が続かず、全部で mokuhyo ページくらいになる割りふりを選ぶ
export function narabe(muki, mokuhyo) {
  const n = muki.length, solve = omosa => {
    const best = Array.from({length:n+1}, () => new Map()); best[0].set("", {c:0, pre:null});
    for (let i = 0; i < n; i++) for (const [k0, s] of best[i]) for (let m = 1; m <= 4 && i+m <= n; m++) (KATA[muki.slice(i, i+m).join("")] || []).forEach(([na, c, w], j) => {
      const key = m+":"+j+":"+w.length+na, mae = k0.split(":"); let cost = s.c+omosa+c;
      if (k0 === key) cost += 3; else if (mae[0] === String(m)) cost += 1.1;
      if (s.pre && s.pre.k === key) cost += .6;
      if (i === 0 && !(m === 1 && j === 0)) cost += 9; if (i+m === n && m !== 1) cost += 5;
      const o = best[i+m].get(key); if (!o || o.c > cost) best[i+m].set(key, {c:cost, pre:{i, k:k0}, i, m, na, w});
    });
    let [k, s] = [...best[n]].sort((a, b) => a[1].c-b[1].c)[0], out = [];
    while (s.pre) { out.unshift({na:s.na, sya:s.w.map((w, q) => ({i:s.i+q, w}))}); s = best[s.pre.i].get(s.pre.k); }
    return out; };
  let r = null; for (let o = -4; o <= 4; o += .1) { const a = solve(o); if (!r || Math.abs(a.length-mokuhyo) < Math.abs(r.length-mokuhyo)) r = a; } return r;
}
