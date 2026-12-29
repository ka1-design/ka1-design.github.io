// 作った人のGoogleドライブに置いて、押すとめくれるリンクにする。写真は、こちらのサーバーを通らない
const GID = "873568934551-5an6va2md4kmssr3lnbsn75p65jhqtup.apps.googleusercontent.com", KEY = "AIzaSyDUX6KKt6YfnqauPVdZCsOKpNwVVEqbUHw", API = "https://www.googleapis.com/", HANI = "https://www.googleapis.com/auth/drive.file";
const hito = t => Object.assign(new Error(t), {hito:t}); let tok = "", till = 0;
export const junbi = () => { const g = document.createElement("script"); g.src = "https://accounts.google.com/gsi/client"; g.async = true; document.head.append(g); };
export const adr = id => `${location.origin}${location.pathname}#b=${id}`;
// 押した瞬間に呼ぶ（間に待ちを入れると、Googleの画面が開かない）
export const wasureru = () => { tok = ""; };
export const kyoka = erabu => new Promise((ok, ng) => { if (tok && Date.now() < till) return ok(); if (!window.google?.accounts) return ng(hito("Googleの準備がまだです。少し待って、もう一度押してください。"));
  google.accounts.oauth2.initTokenClient({client_id:GID, scope:HANI, callback:a => { if (a.error || !google.accounts.oauth2.hasGrantedAllScopes(a, HANI)) return ng(hito("Googleドライブへの許可がなかったので、置けませんでした。\nもう一度押して、ドライブの所にチェックを入れてください。")); tok = a.access_token; till = Date.now()+(a.expires_in-60)*1000; ok(); }, error_callback:e => ng(hito(e?.type === "popup_failed_to_open" ? "Googleの画面を開けませんでした。もう一度押してください。" : "Googleの画面が閉じられました。もう一度押してください。"))}).requestAccessToken(erabu ? {prompt:"select_account"} : {}); });
const drv = (m, u, body, type, susumu) => new Promise((ok, ng) => { const x = new XMLHttpRequest(); x.open(m, API+u); x.setRequestHeader("Authorization", "Bearer "+tok); if (type) x.setRequestHeader("Content-Type", type); if (susumu) x.upload.onprogress = e => e.total && susumu(Math.round(e.loaded/e.total*100));
  x.onerror = () => ng(hito("電波が届きませんでした。もう一度押してください。")); x.onload = () => { if (x.status < 300) return ok(x.responseText ? JSON.parse(x.responseText) : null); console.error(x.status, x.responseText); if (x.status === 401) tok = ""; ng(Object.assign(hito(`うまくいきませんでした（番号 ${x.status}）。もう一度押してください。`), {n:x.status})); }; x.send(body); });
const HAKO = "筆跡のアルバム", hako = async () => { const q = encodeURIComponent(`name = '${HAKO}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`), a = await drv("GET", `drive/v3/files?q=${q}&fields=files(id)&pageSize=1`); return a.files[0]?.id || (await drv("POST", "drive/v3/files?fields=id", JSON.stringify({name:HAKO, mimeType:"application/vnd.google-apps.folder"}), "application/json")).id; };
// mae＝前に出したリンク。あれば同じリンクの中身を入れ替える
export async function oku(f, mae, susumu) { const B = "alb"+Math.random().toString(36).slice(2), body = oya => new Blob([`--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:f.name, ...(oya && {parents:[oya]})})}\r\n--${B}\r\nContent-Type: application/pdf\r\n\r\n`, f, `\r\n--${B}--`]), T = "multipart/related; boundary="+B, h = {id:mae?.id || "", perm:mae?.perm || ""};
  if (h.id) try { await drv("PATCH", `upload/drive/v3/files/${h.id}?uploadType=multipart&fields=id`, body(), T, susumu); } catch (e) { if (e.n === 404 || e.n === 403) e.betu = true; throw e; } // 勝手に別のリンクは作らない
  if (!h.id) h.id = (await drv("POST", "upload/drive/v3/files?uploadType=multipart&fields=id", body(await hako()), T, susumu)).id;
  if (!h.perm) try { h.perm = (await drv("POST", `drive/v3/files/${h.id}/permissions?fields=id`, JSON.stringify({type:"anyone", role:"reader", allowFileDiscovery:false}), "application/json")).id; } catch (e) { if (e.n === 403) throw hito("このGoogleでは、リンクで見せる設定ができませんでした。会社や学校のGoogleの時は、ご自分のGoogleで試してください。"); throw e; }
  return h; }
export async function tomeru(h) { await drv("DELETE", `drive/v3/files/${h.id}/permissions/${h.perm}`); return {id:h.id, perm:""}; }
export async function yomu(b, susumu) { if (!/^[\w-]{10,80}$/.test(b)) throw hito("リンクが途中で切れているようです。届いたリンクを、もう一度押してください。");
  const u = `${API}drive/v3/files/${b}`; let a, zen = 0; fetch(`${u}?fields=size&key=${KEY}`).then(r => r.json()).then(j => { zen = +j.size || 0; }).catch(() => {}); try { a = await fetch(`${u}?alt=media&key=${KEY}`); } catch { throw hito("電波が届きませんでした。少し待って、開き直してください。"); }
  if (a.status === 404) throw hito("このアルバムは、いま見られません。\n送ってくれた方に聞いてください。"); if (!a.ok) throw hito("いま開けません。少し待って、開き直してください。");
  try { if (!a.body?.getReader) return await a.blob(); const r = a.body.getReader(), k = []; let n = 0; for (;;) { const {done, value} = await r.read(); if (done) break; k.push(value); n += value.length; if (zen) susumu(Math.min(99, Math.round(n/zen*100))); } return new Blob(k); } catch { throw hito("途中で電波が切れました。開き直してください。"); } }
