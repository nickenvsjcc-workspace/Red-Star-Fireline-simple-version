/* 大屏模式：給 Android 9 那類互動觸控大屏。只用 ES5。放在 <head> 主要 <style> 的後面、遊戲程式的前面。
   1. window.__big：這台要不要用大屏模式。設定可選 自動／開／關，網址加 ?big=1 或 ?big=0 也可以，會記住。
   2. 舊瀏覽器（Chrome 88 以前）看不懂的 CSS，開機時翻譯一次。新瀏覽器會直接跳過，不受影響。
   3. 大屏模式關掉毛玻璃、大片陰影和一直跑的裝飾動畫。 */
(function(){
'use strict';
var D=document,R=D.documentElement,K='big:rsf_big',N=navigator,T=window.__oldTest||{};   /* __oldTest 只給自動測試用，假裝沒有某個功能 */

/* ---------- 1. 是不是大屏 ---------- */
var set='auto',q=/[?&]big=([01]|auto)/.exec(location.search);
try{set=localStorage.getItem(K)||'auto';if(q){set=q[1];localStorage.setItem(K,set);}}catch(e){if(q)set=q[1];}
function auto(){
  var u=N.userAgent||'',s=window.screen||{},a=/Android ?(\d+)?/.exec(u),L=Math.max(s.width||0,s.height||0),S=Math.min(s.width||0,s.height||0),
      touch='ontouchstart' in window||N.maxTouchPoints>0;
  if(window.__bigDef)return true;                      /* 大屏版自己的網址：全部裝置都開，才都有雙人同機 */
  if(!touch||S<700)return false;                       /* 手機不算 */
  if(a)return L>=1600||(+a[1]||99)<=9;                 /* Android：寬 1600 以上，或 Android 9 以下的大螢幕 */
  return /X11; Linux/.test(u)&&!/CrOS/.test(u)&&L>=1600;   /* 有些大屏的瀏覽器會自稱是 Linux 電腦 */
}
var big=set==='1'||set!=='0'&&auto();
window.__big=big;   /* 名稱不能用 big：遊戲的大按鈕就叫 .big，按下的效果會套到整個網頁 */
if(big)R.classList.add('rsfBig');

/* ---------- 2. 舊瀏覽器的 CSS ---------- */
function sel(s){try{D.createDocumentFragment().querySelector(s);return true;}catch(e){return false;}}
function sup(p,v){try{return CSS.supports(p,v);}catch(e){return false;}}
function flexGap(){var a=D.createElement('div'),h;a.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';a.appendChild(D.createElement('i'));a.appendChild(D.createElement('i'));R.appendChild(a);h=a.scrollHeight;R.removeChild(a);return h===1;}
var ok={is:!T.is&&sel(':is(a)'),fv:!T.fv&&sel(':focus-visible'),max:!T.max&&sup('width','max(1px,2px)'),env:!T.env&&sup('width','env(safe-area-inset-left,0px)'),ar:!T.ar&&sup('aspect-ratio','1/1'),gap:!T.gap&&flexGap()};
window.__cssOld=!(ok.is&&ok.fv&&ok.max&&ok.env&&ok.ar&&ok.gap);

function cut(s,c){var o=[],d=0,b=0,i,x;for(i=0;i<s.length;i++){x=s.charCodeAt(i);if(x===40||x===91)d++;else if(x===41||x===93)d--;else if(d===0&&s.charAt(i)===c){o.push(s.slice(b,i));b=i+1;}}o.push(s.slice(b));return o;}
function close(s,i){for(var d=1;i<s.length&&d;i++){var x=s.charCodeAt(i);if(x===40)d++;else if(x===41)d--;}return i;}
function isOut(s){   /* :is(a,b) c → a c,b c */
  var i=s.indexOf(':is(');if(i<0)return [s];
  var e=close(s,i+4),p=s.slice(0,i),t=s.slice(e),o=[];
  cut(s.slice(i+4,e-1),',').forEach(function(x){x=x.trim();
    /* div:is(.a) 這種，標籤名要在前面 */
    isOut(p+x+t).forEach(function(y){o.push(y);});});
  return o;}
function selFix(s){
  var L=cut(s,','),o=[];
  L.forEach(function(x){if(!ok.fv&&x.indexOf(':focus-visible')>=0)return;if(!ok.is)isOut(x).forEach(function(y){o.push(y);});else o.push(x);});
  return o.join(',');}
var W,H,U;
function size(){W=window.innerWidth;H=window.innerHeight;U=Math.max(Math.min(W,H)/100,5.6);}   /* 和遊戲算 --u 的方法一樣 */
function px(s){   /* 估一個長度有幾 px，只拿來比大小 */
  s=s.replace(/env\([^()]*\)/g,'0px').replace(/var\(--u\)/g,'('+U+')').replace(/calc/g,'')
    .replace(/([\d.]+)(px|vmin|vmax|vw|vh|%|em|rem)/g,function(m,n,u){return '('+n+'*'+({px:1,vmin:Math.min(W,H)/100,vmax:Math.max(W,H)/100,vw:W/100,vh:H/100,'%':W/100,em:16,rem:16}[u])+')';});
  if(/[^\d.+\-*\/() e]/.test(s))return NaN;
  try{return num(s);}catch(e){return NaN;}}
function num(s){   /* 四則運算，不用 eval */
  var i=0;s=s.replace(/ /g,'');
  function a(){var v=m(),c;while((c=s.charAt(i))==='+'||c==='-'){i++;var w=m();v=c==='+'?v+w:v-w;}return v;}
  function m(){var v=f(),c;while((c=s.charAt(i))==='*'||c==='/'){i++;var w=f();v=c==='*'?v*w:v/w;}return v;}
  function f(){var c=s.charAt(i),v;if(c==='('){i++;v=a();i++;return v;}if(c==='-'){i++;return -f();}if(c==='+'){i++;return f();}
    var x=/^[\d.]+(e-?\d+)?/.exec(s.slice(i));if(!x)throw 0;i+=x[0].length;return +x[0];}
  return a();}
var FN=/(^|[^\w-])(max|min|clamp)\(/;
function valFix(v){
  if(!ok.env)v=v.replace(/env\([^(),]*,([^()]*)\)/g,'$1').replace(/env\([^()]*\)/g,'0px');
  if(ok.max)return v;
  var m,g=0;
  while((m=FN.exec(v))&&g++<40){
    var b=m.index+m[1].length,e=close(v,b+m[2].length+1),A=cut(v.slice(b+m[2].length+1,e-1),',').map(function(x){x=x.trim();return FN.test(x)?valFix(x):x;}),P=A.map(px),k=0;
    if(m[2]==='clamp')k=P[1]<P[0]?0:P[1]>P[2]?2:1;
    else for(var i=1;i<A.length;i++)if(P[k]!==P[k]||(m[2]==='max'?P[i]>P[k]:P[i]<P[k]))k=i;
    var r=A[k];if(/[*\/]| [+-] /.test(r)&&r.indexOf('calc(')!==0)r='calc('+r+')';
    v=v.slice(0,b)+r+v.slice(e);}
  return v;}
var GS=[];   /* 有設 gap 的選擇器，等一下用邊距補 */
function decl(b,s){
  return cut(b,';').map(function(d){
    var i=d.indexOf(':');if(i<0)return d;var p=d.slice(0,i).trim(),v=d.slice(i+1);
    if(!ok.ar&&p==='aspect-ratio'){var n=/^\s*([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(v),w=/(?:^|;)width:([\d.]+)%/.exec(b);return n&&w?'height:0;padding-bottom:'+(w[1]*(n[2]||1)/n[1])+'%':'';}
    if(!ok.gap&&/^(row-|column-)?gap$/.test(p))GS.push(s);
    if(!ok.max||!ok.env){if(p.slice(0,2)!=='--'||FN.test(v)||v.indexOf('env(')>=0)v=valFix(v);}
    return p+':'+v;}).join(';');}
function sheet(c){
  c=c.replace(/\/\*[\s\S]*?\*\//g,'');var o='',i=0,n=c.length;
  while(i<n){
    var j=c.indexOf('{',i);if(j<0)break;
    var s=c.slice(i,j).trim(),d=1,k=j+1,x;
    while(d&&k<n){x=c.charCodeAt(k++);if(x===123)d++;else if(x===125)d--;}
    var b=c.slice(j+1,k-1);i=k;
    if(s.charAt(0)==='@'){o+=s+'{'+(/^@(media|supports)/.test(s)?sheet(b):/keyframes/.test(s)?frames(b):b)+'}';continue;}
    s=selFix(s);if(s)o+=s+'{'+decl(b,s)+'}';}
  return o;}
function frames(b){return b.replace(/\{([^{}]*)\}/g,function(m,x){return '{'+decl(x,'')+'}';});}

/* 舊瀏覽器的 flex 沒有 gap：看得到的容器，把間距加到第二個以後的子元素 */
var GQ='',busy=0;
function gapRun(){
  busy=0;if(!GQ)return;var L=D.querySelectorAll(GQ),J=[],i;
  for(i=0;i<L.length;i++){var e=L[i];if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;
    var c=getComputedStyle(e);if(c.display!=='flex'&&c.display!=='inline-flex')continue;
    var col=c.flexDirection.indexOf('column')===0,rev=/reverse/.test(c.flexDirection),g=parseFloat(T.gap?e.getAttribute('data-rg')||0:col?(c.rowGap||c.gridRowGap):(c.columnGap||c.gridColumnGap))||0,wr=c.flexWrap!=='nowrap',rg=wr&&!col?parseFloat(T.gap?e.getAttribute('data-rg2')||0:(c.rowGap||c.gridRowGap))||0:0;
    J.push([e,col,rev,g,rg]);}
  J.forEach(function(j){var p=j[1]?(j[2]?'marginBottom':'marginTop'):(j[2]?'marginRight':'marginLeft'),f=1,top=null,C=j[0].children,z;
    for(z=0;z<C.length;z++){var h=C[z],s=getComputedStyle(h);if(s.display==='none'||s.position==='absolute'||s.position==='fixed')continue;
      if(h.__gp){h.style[h.__gp]=h.__g0||'';h.__gp=null;}
      if(h.__gr){h.style.marginBottom='';h.__gr=0;}
      if(!f&&j[3]){var o=parseFloat(getComputedStyle(h)[p])||0;if(o<j[3]*1.2+24){h.__g0=h.style[p];h.__gp=p;h.style.setProperty(p.replace(/[A-Z]/,function(x){return '-'+x.toLowerCase();}),(o+j[3])+'px','important');}}
      if(j[4]){h.style.marginBottom=j[4]+'px';h.__gr=1;}
      f=0;}});}
function gapAsk(){if(!busy){busy=1;requestAnimationFrame(gapRun);}}

var ST=[],SRC=[],last='';
function build(){
  size();var key=[W,H].join();if(key===last)return;last=key;GS=[];
  for(var i=0;i<ST.length;i++)ST[i].textContent=sheet(SRC[i]);
  if(!ok.gap){var s={};cut(GS.join(','),',').forEach(function(x){x=x.trim();if(x&&!/::|:hover|:active/.test(x))s[x]=1;});GQ=Object.keys(s).filter(sel).join(',');gapAsk();}}
if(window.__cssOld){
  var t0=Date.now();
  try{
    [].forEach.call(D.querySelectorAll('style'),function(e){if(e.textContent.length>2000){ST.push(e);SRC.push(e.textContent);}});
    build();var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(build,250);});
    if(!ok.gap)D.addEventListener('DOMContentLoaded',function(){new MutationObserver(gapAsk).observe(D.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});gapAsk();});
  }catch(e){if(window.console)console.error('big.js',e);ST.forEach(function(e,i){e.textContent=SRC[i];});}
  window.__cssMs=Date.now()-t0;}

/* ---------- 3. 大屏模式的樣式 ---------- */
if(big){var s=D.createElement('style');s.id='bigCss';
  s.textContent='html.rsfBig *,html.rsfBig *::before,html.rsfBig *::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'+
    'html.rsfBig .ov *,html.rsfBig .ov *::before,html.rsfBig .ov *::after{animation-iteration-count:1!important}'+
    'html.rsfBig #goE2,html.rsfBig #rk2{display:block!important}#faMenu.seA #faTwo{display:none!important}'+
    /* 雙人選槍：左半邊 P1、右半邊 P2，各自一欄五把槍，不用捲動 */
    '@ .pcols{position:absolute!important;left:calc(2.4*var(--u))!important;right:calc(2.4*var(--u))!important;top:calc(12*var(--u))!important;bottom:calc(12*var(--u))!important;width:auto!important;height:auto!important;max-height:none!important;display:flex!important;flex-direction:row!important;overflow:visible!important;background:none!important;box-shadow:none!important;padding:0!important}'+
    '@ .pcol{flex:1 1 0!important;min-width:0!important;width:auto!important;height:100%!important;display:flex!important;flex-direction:column!important;margin:0!important;padding:calc(1.2*var(--u))!important;border-radius:calc(2.4*var(--u))!important;background:#171830!important;overflow:hidden!important}'+
    '@ #pc1{margin-left:calc(2.4*var(--u))!important}'+
    '@ .ph{display:block!important;visibility:visible!important;flex:none!important;font-size:calc(2.4*var(--u))!important;font-weight:700!important;line-height:1.2!important;margin:0 0 calc(1*var(--u))!important;padding:0!important;text-align:left!important}'+
    '@ #pc0 .ph{color:#8DB4FF!important}@ #pc1 .ph{color:#FF9A6B!important}'+
    '@ .cards{flex:1 1 0!important;min-height:0!important;width:auto!important;display:flex!important;flex-direction:column!important;margin:0!important;padding:0!important;overflow:visible!important}'+
    '@ .card{flex:1 1 0!important;min-height:0!important;width:auto!important;display:flex!important;flex-direction:row!important;align-items:center!important;margin:0 0 calc(.9*var(--u))!important;padding:0 calc(1.8*var(--u))!important;border-radius:calc(1.6*var(--u))!important;box-shadow:none!important;border:calc(.45*var(--u)) solid transparent!important}'+
    '@ .card:last-child{margin-bottom:0!important}@ #pc0 .card.on{border-color:#4f8ff0!important;background:#dfe8fb!important}@ #pc1 .card.on{border-color:#F97657!important;background:#fde4dc!important}'+
    '@ .card svg,@ .card .gsk{flex:none!important;width:46%!important;height:78%!important;margin:0 calc(2*var(--u)) 0 0!important;object-fit:contain}'+
    '@ .card .cn{flex:1 1 0!important;margin:0!important;font-size:calc(3*var(--u))!important;text-align:left!important}'+
    '@ .card>:not(svg):not(.gsk):not(.cn){display:none!important}'+
    '@ .pgIn{background:none!important;box-shadow:none!important;border:0!important}@ #pc1{border:0!important}@ #pickEv,@ .gaI,@ .gaCv,@ .btL,@ #eqSt,@ #skRow{display:none!important}'+
    '@ .pkFt{position:absolute!important;left:0!important;right:0!important;top:auto!important;bottom:calc(2*var(--u))!important;height:calc(8*var(--u))!important;display:flex!important;justify-content:center!important;align-items:center!important;margin:0!important;padding:0!important;background:none!important}'+
    '@ .pkFt .pbtns{position:static!important;display:flex!important;margin:0!important;width:auto!important}@ #pickGo{position:static!important;margin:0!important;min-width:calc(34*var(--u))!important;height:calc(7.4*var(--u))!important}'+
    /* 排位頁的雙人同機：放在技能鈕左邊，樣子一樣 */
    '~ #rkOv #rk2{position:absolute!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;padding:0!important;min-height:0!important;width:max(160px,calc(25*var(--u)))!important;height:max(48px,calc(6.8*var(--u)))!important;right:calc(var(--gp) + env(safe-area-inset-right,0px) + max(160px,25*var(--u)) + max(8px,1.4*var(--u)))!important;bottom:calc(var(--cb) + max(48px,6.8*var(--u)) + 1.2*var(--u) + 4px + env(safe-area-inset-bottom,0px))!important;border:0!important;border-radius:980px!important;background:#2b2c52!important;box-shadow:0 4px 12px rgba(10,11,28,.45)!important;color:#ecece6!important;font-size:max(15px,calc(2*var(--u)))!important;font-weight:700!important;line-height:1.1!important}'+
    '~ #rk2 br{display:none!important}~ #rk2 small{margin:0 0 0 .8em!important;font-size:max(12px,calc(1.6*var(--u)))!important;color:#c9cad9!important;font-weight:600!important}'+
    'html.rsfBig .lg,html.rsfBig .ov:not(.pg):not(#menu)>*,html.rsfBig .setbox{background-color:#ecece6}';
  s.textContent=s.textContent.replace(/@ /g,'html.rsfBig:not(#n1):not(#n2):not(#n3):not(#n4):not(#n5):not(#n6) #pick .pickbox.two ').replace(/~ /g,'html.rsfBig:not(#n1):not(#n2):not(#n3):not(#n4):not(#n5):not(#n6) ');   /* 要蓋過遊戲原本疊很多層的寫法 */
  D.head.appendChild(s);}

/* ---------- 雙人同機（只有大屏模式有）：左右分割，左邊 P1、右邊 P2 ---------- */
if(big)D.addEventListener('DOMContentLoaded',function(){
  var m=D.querySelector('#faMenu .modes');if(!m)return;
  var t=D.createElement('button');t.className='mode p2';t.id='faTwo';t.innerHTML='雙人同機<br><small>左右分割，加兩個電腦</small>';
  m.insertBefore(t,D.getElementById('faRm'));t.addEventListener('click',function(){if(window.__rsf2p)window.__rsf2p();});});

/* ---------- 設定裡的開關 ---------- */
D.addEventListener('DOMContentLoaded',function(){
  var a=D.querySelector('.seg[data-k="quality"]');a=a&&a.parentNode;if(!a)return;
  var r=D.createElement('div');r.className='row';
  /* 不用 .seg：遊戲會把所有 .seg 當成自己的設定來重畫 */
  r.innerHTML='<div class="sbL"><label>大屏模式</label><small>觸控大屏、較慢的裝置用。按了會重新載入</small></div><button class="sbOk" id="bigBtn"></button>';
  a.parentNode.insertBefore(r,a.nextSibling);
  var b=D.getElementById('bigBtn'),O=['auto','1','0'];b.textContent=set==='auto'?'自動（'+(big?'開':'關')+'）':set==='1'?'開':'關';
  b.addEventListener('click',function(){try{localStorage.setItem(K,O[(O.indexOf(set)+1)%3]);}catch(e){}location.href=location.pathname;});});
})();
