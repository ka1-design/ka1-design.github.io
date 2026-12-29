// ネガの型：カラーの写真を渡すだけ。白黒のネガは、ここで自動で作る
// nega(置く場所, [{url, w, h}]) を呼ぶと始まり、返ってきた関数を呼ぶと終わる
export function nega(oya,L,soudan=null){
const ne=document.createElement('div');ne.id='ng';
ne.innerHTML='<header><span class="kazu"></span><button type="button" class="kae">全部を現像</button></header><div class="obis"></div><footer role="status"></footer><button type="button" class="sodan" hidden>次の撮影を相談する</button><div class="kura"></div><button class="inga" type="button" aria-label="写真を閉じる"><img alt=""></button><p class="ato">もう一度押すと、戻ります</p><button class="toji" type="button">戻る</button>';
oya.append(ne);if(soudan){const b=ne.querySelector(".sodan");b.hidden=false;b.onclick=soudan}
const $=x=>ne.querySelector(x),AC=new AbortController(),sig={signal:AC.signal},on=(t,f)=>addEventListener(t,f,sig);let owari=false;
const sizuka=matchMedia('(prefers-reduced-motion:reduce)').matches,K=[],m=$('.obis'),inga=$('.inga'),im=inga.querySelector('img'),HAJIME='ネガに触れてください。左右にも流れます';
let hirak=null,ugoki=0,hiku=false,saigo=null,zenbu=false; // saigo＝最後に触れたコマ。現像できたら、この1枚が浮かぶ
const iu=t=>{if($('footer').textContent!==t)$('footer').textContent=t};
const annai=()=>{const n=K.filter(k=>k.zumi).length;iu(ugoku.size?'現像しています':K.some(k=>k.matu)?'写真を用意しています':n===K.length?'全部の写真が現像できました':n?'押すと、1枚ずつ現像されます':HAJIME);$('.kae').disabled=zenbu;$('.kae').textContent=zenbu?'現像しています':n===K.length?'ネガに戻す':'全部を現像'};iu(HAJIME);
const DPR=Math.min(2,window.devicePixelRatio||1),cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},suteru=(k,...n)=>n.forEach(x=>{if(k[x]){k[x].width=k[x].height=0;k[x]=null}});
const men=cv(2,2),kasane=cv(2,2); // しずくの型は、全部のコマで使い回す
const obi=L.length<=8?1:L.length<=16?2:3,OBI=Math.ceil(L.length/obi);
for(let o=0;o<L.length;o+=OBI){
  const n=document.createElement('div');n.className='nagasi';
  n.innerHTML='<div class="obi"><div class="ana"></div><div class="ks"></div><div class="ana"></div></div>';
  const ks=n.querySelector('.ks');
  for(let i=o;i<Math.min(o+OBI,L.length);i++){
    const d=document.createElement('div'),b=document.createElement('button'),c=cv(2,2),hi=Math.max(.5,Math.min(2.4,L[i].w/L[i].h));
    b.type='button';b.className='koma';b.style.width=`calc(var(--h)*${hi})`;b.append(c);b.setAttribute('aria-label',(i+1)+'枚目のネガを現像する');
    const s=document.createElement('span');s.className='no';s.textContent=(i+1)+'　▸ '+(i+1)+'A';d.append(b,s);ks.append(d);
    const k={i,b,c,hi,src:L[i].url,zumi:false,ten:null};K.push(k);tunagu(k);
  }
  m.append(n);mausu(n);
}
// 1本ずつ少しずらして、続きがあることを見せる
ne.querySelectorAll('.nagasi').forEach((n,i)=>{n.scrollLeft=[40,120,70][i]||0});
// 見えているコマから順に、4枚ずつ用意する
async function yomu(){const mi=k=>{const r=k.b.getBoundingClientRect();return r.left<innerWidth&&r.right>0?0:1},J=[...K].sort((a,b)=>mi(a)-mi(b)||a.i%OBI-b.i%OBI);
  await Promise.all([0,1,2,3].map(async()=>{for(let k;!owari&&(k=J.shift());)await tukuru(k)}))}
async function tukuru(k){
  const g=new Image();g.src=k.src;try{await g.decode()}catch{k.b.disabled=true;return}if(owari)return;
  const h=Math.max(2,Math.round(k.b.clientHeight*DPR)),w=Math.max(2,Math.round(h*k.hi));k.c.width=w;k.c.height=h;suteru(k,'iro');k.iro=cv(w,h);
  const t=Math.max(w/g.naturalWidth,h/g.naturalHeight),x=k.iro.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(g,(w-g.naturalWidth*t)/2,(h-g.naturalHeight*t)/2,g.naturalWidth*t,g.naturalHeight*t);
  maku(k);egaku(k);if(!k.ten)suteru(k,'siro','nega');k.b.dataset.ok=1;if(k.matu){const q=k.matu;k.matu=null;hajime(k,...q)}
}
function maku(k){const w=k.iro.width,h=k.iro.height;suteru(k,'siro','nega');k.siro=cv(w,h);k.nega=cv(w,h);try{yomitori(k,w,h)}catch{kasaneru(k,w,h)}}
function yomitori(k,w,h){
  const d=k.iro.getContext('2d').getImageData(0,0,w,h),a=d.data,his=new Uint32Array(256),y=new Uint8Array(w*h);
  for(let i=0,j=0;i<a.length;i+=4,j++){const v=(a[i]*77+a[i+1]*150+a[i+2]*29)>>8;y[j]=v;his[v]++}
  let lo=0,hi=255,t=0,c=w*h*.01;while(lo<254&&(t+=his[lo])<c)lo++;t=0;while(hi>lo+1&&(t+=his[hi])<c)hi--;
  const s=new ImageData(w,h),n=new ImageData(w,h);
  for(let i=0,j=0;i<a.length;i+=4,j++){const v=y[j],q=Math.max(0,Math.min(1,(v-lo)/(hi-lo))),e=26+(1-q)*200;
    s.data[i]=s.data[i+1]=s.data[i+2]=v;n.data[i]=n.data[i+1]=n.data[i+2]=e;s.data[i+3]=n.data[i+3]=255}
  k.siro.getContext('2d').putImageData(s,0,0);k.nega.getContext('2d').putImageData(n,0,0);
}
// 画素を読めない置き場所でも、重ね方だけで白黒とネガを作る
function kasaneru(k,w,h){
  const nuru=(c,o,f)=>{const g=c.getContext('2d');g.globalCompositeOperation=o;g.fillStyle=f;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'};
  k.siro.getContext('2d').drawImage(k.iro,0,0);nuru(k.siro,'saturation','#808080');
  k.nega.getContext('2d').drawImage(k.siro,0,0);nuru(k.nega,'difference','#fff');
}
function tane(){return Array.from({length:9},(_,i)=>({a:i/9*6.283+Math.random()*.5,d:.45+Math.random()*.3,r:.42+Math.random()*.3}))}
// しずくの形。まわりが少しいびつに広がる
function sizuku(k,R,e){
  const w=k.c.width,h=k.c.height;if(men.width!==w||men.height!==h){men.width=kasane.width=w;men.height=kasane.height=h}const g=men.getContext('2d');g.clearRect(0,0,w,h);
  const maru=(x,y,r)=>{if(r<1)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#000');q.addColorStop(.55,'#000');q.addColorStop(.78,'#0008');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  maru(k.ten.x*w,k.ten.y*h,R);for(const s of k.ten.t)maru(k.ten.x*w+Math.cos(s.a)*R*s.d,k.ten.y*h+Math.sin(s.a)*R*s.d,R*s.r);
  const o=kasane.getContext('2d');o.globalCompositeOperation='copy';o.drawImage(men,0,0);o.globalCompositeOperation='source-in';o.drawImage(e,0,0);
  return kasane;
}
function egaku(k){
  if(!k.iro)return;const g=k.c.getContext('2d');
  if(k.zumi){g.drawImage(k.iro,0,0);return}
  if(!k.nega)maku(k);
  g.drawImage(k.nega,0,0);if(!k.ten)return;
  // 先に白黒の写真が出て、あとから色が追いかける
  const w=k.c.width,h=k.c.height,M=Math.hypot(w,h)*1.5,p=k.ten.p;
  g.drawImage(sizuku(k,M*p,k.siro),0,0);const q=Math.max(0,(p-.07)/.93);if(q>0)g.drawImage(sizuku(k,M*q,k.iro),0,0);
}
const ugoku=new Set();
function mawasu(k){ugoku.add(k);if(!ugoki)ugoki=requestAnimationFrame(koma)}
let mae=0;
function koma(t){
  if(owari)return;
  const dt=Math.min(.1,mae?(t-mae)/1000:.016);mae=t;
  for(const k of ugoku){const e=k.ten;if(!e){ugoku.delete(k);continue}
    if(e.yame){e.p-=dt*.9;if(e.p<=0){k.ten=null;ugoku.delete(k);k.b.classList.remove('ima');egaku(k);suteru(k,'siro','nega');continue}}
    else e.p+=dt*(sizuka?4:(.55+e.p*.9));
    if(e.p>=1){k.zumi=true;k.ten=null;ugoku.delete(k);k.b.setAttribute('aria-label',(k.i+1)+'枚目の写真を大きく見る');kazoe();
      k.b.classList.remove('ima');if(e.miseru&&saigo===k&&!hirak&&!hiku)hiraku(k)}
    egaku(k);if(k.zumi)suteru(k,'siro','nega')}
  if(ugoku.size)ugoki=requestAnimationFrame(koma);else{ugoki=0;mae=0;zenbu=false}annai()
}
function hajime(k,x,y,miseru){if(k.zumi)return;if(miseru)saigo=k;if(!k.iro){k.matu=[x,y,miseru];annai();return}if(k.ten){k.ten.yame=false;return}k.ten={x,y,p:sizuka?.3:.13,t:tane(),miseru};k.b.classList.add('ima');egaku(k);mawasu(k);annai()}
function yameru(k){k.matu=null;if(k.ten)k.ten.yame=true}
function kazoe(){$('.kazu').textContent=K.filter(k=>k.zumi).length+' / '+K.length+'枚';annai()}
function tunagu(k){
  // 置いた瞬間から現像が始まる。流す動きになったら、にじみは引いていく
  k.b.addEventListener('pointerdown',e=>{if(e.button)return;const r=k.b.getBoundingClientRect();k.osi=[e.clientX,e.clientY];k.kita=k.zumi;hiku=false;hajime(k,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,true)});
  k.b.addEventListener('pointercancel',()=>yameru(k));
  k.b.addEventListener('click',e=>{if(hiku){hiku=false;return}
    if(k.zumi){if(k.kita!==false||!e.detail)hiraku(k)}else hajime(k,.5,.5,true);k.kita=undefined});
  k.b.addEventListener('contextmenu',e=>e.preventDefault());
}
// パソコンでは、つかんで流す
function mausu(n){let s=null;
  n.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button){s={x:e.clientX,l:n.scrollLeft}}});
  on('pointermove',e=>{if(!s)return;const d=e.clientX-s.x;if(!hiku&&Math.abs(d)>6&&n.scrollWidth>n.clientWidth){hiku=true;K.forEach(k=>{if(n.contains(k.b))yameru(k)})}if(hiku)n.scrollLeft=s.l-d});
  on('pointerup',()=>{if(s){s=null;setTimeout(()=>hiku=false,0)}});
  n.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){n.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
}
// 1枚の写真になって、手前に浮かぶ
function katati(k){const q=k.hi,W=ne.clientWidth,H=ne.clientHeight,f=Math.max(10,Math.min(20,W*.035)),s=f*3;
  let w=Math.min(W-40,q<1?460:860)-f*2,h=w/q;const mh=H-(H<480?110:150)-f-s;if(h>mh){h=mh;w=h*q}
  return{w:w+f*2,h:h+f+s,f,s,x:(W-w-f*2)/2,y:(H-h-f-s)/2}}
function moto(k,z){const r=k.b.getBoundingClientRect(),q=r.width/(z.w-z.f*2);return`translate(${r.left-z.f*q}px,${r.top-z.f*q}px) scale(${q})`}
function hiraku(k){
  if(hirak)return;hirak=k;const z=katati(k);im.src=k.src;im.alt=(k.i+1)+'枚目の写真';
  inga.style.cssText=`width:${z.w}px;height:${z.h}px;padding:${z.f}px ${z.f}px ${z.s}px;visibility:visible`;ne.classList.add('mise');k.z=z;
  const a=`translate(${z.x}px,${z.y}px)`;inga.style.transform=a;$('.ato').style.top=Math.min(z.y+z.h+14,ne.clientHeight-40)+'px';
  inga.animate([{transform:moto(k,z),opacity:0},{opacity:1,offset:.15},{transform:a,opacity:1}],{duration:sizuka?1:460,easing:'cubic-bezier(.2,.75,.2,1)'});
  $('.toji').focus({preventScroll:true});
}
function tojiru(){
  if(!hirak)return;const k=hirak;hirak=null;ne.classList.remove('mise');
  const v=inga.animate([{transform:inga.style.transform,opacity:1},{opacity:1,offset:.8},{transform:moto(k,k.z),opacity:0}],{duration:sizuka?1:420,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'});
  v.onfinish=()=>{if(!hirak)inga.style.visibility='hidden';v.cancel()};k.b.focus({preventScroll:true});
}
inga.onclick=tojiru;$('.kura').onclick=tojiru;$('.toji').onclick=tojiru;on('keydown',e=>{if(e.key==='Escape')tojiru()});
$('.kae').onclick=()=>{
  if(K.every(k=>k.zumi)){K.forEach(k=>{k.zumi=false;k.ten=null;k.b.setAttribute('aria-label',(k.i+1)+'枚目のネガを現像する');egaku(k);suteru(k,'siro','nega')});kazoe();saigo=null;annai();return}
  const mi=[];zenbu=true;saigo=null;for(const k of K.filter(k=>!k.zumi&&k.iro)){const r=k.b.getBoundingClientRect();if(r.right>0&&r.left<innerWidth)mi.push(k);else{k.ten=null;ugoku.delete(k);k.zumi=true;k.b.setAttribute('aria-label',(k.i+1)+'枚目の写真を大きく見る');egaku(k);suteru(k,'siro','nega')}}
  // 見えているコマだけ動かし、画面の外は先に仕上げておく
  kazoe();mi.forEach((k,j)=>setTimeout(()=>hajime(k,.3+Math.random()*.4,.3+Math.random()*.4,false),sizuka?0:j*Math.min(60,500/mi.length)));if(!mi.length)zenbu=false;annai()};
let rt;on('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(owari)return;yomu();if(hirak){const z=katati(hirak);hirak.z=z;Object.assign(inga.style,{width:z.w+'px',height:z.h+'px',padding:`${z.f}px ${z.f}px ${z.s}px`,transform:`translate(${z.x}px,${z.y}px)`})}},150)});
kazoe();yomu();
return()=>{owari=true;AC.abort();cancelAnimationFrame(ugoki);K.forEach(k=>{suteru(k,'iro','siro','nega','c')});men.width=kasane.width=0;ne.remove()};
}
