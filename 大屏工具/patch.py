#!/usr/bin/env python3
"""把大屏模式套到一份 v5.9.1 的網站檔案（給測試用，也當作接點說明）。
用法：python3 patch.py 網站資料夾
每個接點都要剛好找到一次，找不到就停下來，不會套一半。"""
import sys,os,re,glob,shutil,hashlib
d=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
g=[f for f in glob.glob(d+'/js/g2-*.js') if os.path.basename(f) in open(d+'/index.html',encoding='utf8').read()][0]
j=open(g,encoding='utf8').read();h=open(d+'/index.html',encoding='utf8').read()
def r(s,a,b,why):
    n=s.count(a)
    if n!=1:sys.exit('接點對不上（找到 %d 次）：%s\n%s'%(n,why,a[:120]))
    return s.replace(a,b)
# 1. 判斷慢裝置、觸控、小貼圖的地方，都先看 window.__big
j=r(j,'Fe=/Android/i.test(navigator.userAgent)&&(','Fe=!!window.__big||/Android/i.test(navigator.userAgent)&&(','慢裝置')
j=r(j,'function Yh(){var t=navigator.userAgent||"";return','function Yh(){if(window.__big&&("ontouchstart"in window||navigator.maxTouchPoints>0))return!0;var t=navigator.userAgent||"";return','觸控')
j=r(j,'var vo=/iP(hone|ad|od)|Android/.test(navigator.userAgent)||','var vo=!!window.__big||/iP(hone|ad|od)|Android/.test(navigator.userAgent)||','小貼圖')
# 2. 地圖著色器：3D 雜訊改讀一張做好的雜訊圖
lite=open(here+'/map-lite.js',encoding='utf8').read()
lite=re.sub(r'/\*.*?\*/','',lite,flags=re.S);lite=re.sub(r'\n\s*','',lite)
j=r(j,'try{var Z0=h.getShaderPrecisionFormat(h.FRAGMENT_SHADER,h.HIGH_FLOAT);if(!Z0||!Z0.precision)return;v=Math.min(v,h.getParameter(h.MAX_TEXTURE_SIZE)),n=Z(m1,T1,','try{var Z0=h.getShaderPrecisionFormat(h.FRAGMENT_SHADER,h.HIGH_FLOAT);if(!Z0||!Z0.precision)return;v=Math.min(v,h.getParameter(h.MAX_TEXTURE_SIZE)),n=Z(m1,window.__big?mapLite(T1):T1,','地圖著色器')
j=r(j,'"uFog","uFR","uSh"].forEach(function(Q0){i[Q0]=h.getUniformLocation(n,Q0)})','"uFog","uFR","uSh","uNz"].forEach(function(Q0){i[Q0]=h.getUniformLocation(n,Q0)}),window.__big&&(i.nz=mapNoise(h))','雜訊圖')
j=r(j,'h.uniform1i(i.uSh,3),','h.uniform1i(i.uSh,3),i.nz&&(h.activeTexture(h.TEXTURE7),h.bindTexture(h.TEXTURE_2D,i.nz),h.uniform1i(i.uNz,7)),','畫地圖')
j=r(j,'(function(){"use strict";var xf="u4:";','(function(){"use strict";'+lite+'var xf="u4:";','放函式')
# 3. 解析度和模型細節
j=r(j,'var a=innerWidth*vH()*n*n,i=oy[Y0.quality]||oy.auto;','var a=innerWidth*vH()*n*n,i=oy[Y0.quality]||oy.auto;window.__big&&A.state==="menu"&&(i=1280*720);','大廳解析度')
j=r(j,'i=Math.min(1440,Math.round(innerWidth*a)),','i=Math.min(window.__big?800:1440,Math.round(innerWidth*a)),','火星背景解析度')
j=r(j,'n2.T.lodDist=e||t<=432?8:t<=576?12:18}','n2.T.lodDist=window.__big?6:e||t<=432?8:t<=576?12:18}','角色精簡模型的距離')
j=r(j,'{$0=$0||24,S0=S0||12,w0(function(L,I)','{$0=$0||24,S0=S0||12,window.__big&&($0=Math.max(8,$0*.6|0),S0=Math.max(5,S0*.6|0)),w0(function(L,I)','場外圓形物件')
j=r(j,'var M0=k0.nu||14,t1=k0.sub||5,','var M0=k0.nu||14,t1=k0.sub||5;window.__big&&(M0=Math.max(6,M0*.6|0),t1=Math.max(2,t1*.6|0));var ','場外管線')
j=r(j,'var X=Math.max(k0,M0)+120,f0=84;','var X=Math.max(k0,M0)+120,f0=window.__big?48:84;','場外地形')
j=r(j,'O=Math.max(f0[0],f0[2])>.2,j=O?6:4;','O=!window.__big&&Math.max(f0[0],f0[2])>.2,j=O?6:4;','掩體圓角')
# 4. 雙人同機：外掛公敵加「兩個人＋兩個電腦」，左右分割。應變措施的雙人同機原本就有，只是按鈕被藏起來，由 big.js 打開
j=r(j,'b("#faSo").addEventListener("click",function(){fr(!1,!1,null,"ffa")}),','b("#faSo").addEventListener("click",function(){fr(!1,!1,null,"ffa")}),window.__rsf2p=function(){I3.go="",fr(!0,!1,null,"ffa")},','雙人入口')
j=r(j,'if(qr==="ffa"){fQ(Y0.map);return}','if(qr==="ffa"){fQ(Y0.map,Y7);return}','開始外掛公敵')
j=r(j,'function fQ(t){Sn(!1,!1,{tm:!0,fa:"solo",sea:I3.go,map:t,need:vh,mp:{roster:os([Ea(P8(),"H",Kt()||"你")],Fa()),me:"H"}})}',
 'function fQ(t,e){var r=[Ea(P8(),"H",Kt()||(e?"P1":"你"))];e&&(r.push(Ea({w:[Y0.w1]},"H","P2")),r[1].p2=1);r=os(r,Fa());e&&r.sort(function(a,b){return(a.p2|0)-(b.p2|0)});Sn(!!e,!1,{tm:!0,fa:"solo",sea:I3.go,map:t,need:vh,mp:{roster:r,me:"H"}})}','名單放兩個真人')
j=r(j,'A.tm&&(A.players=r.mp?AU(r.mp):$D(t,a,i,r),A.need=r.need||4),','A.tm&&(A.players=r.mp?AU(r.mp):$D(t,a,i,r),A.need=r.need||4,A.fa&&t&&A.players.forEach(function(x){x.skl="",x.trt="",J9(x,null)})),','雙人不帶天賦')
j=r(j,'A.tb=t&&Y0.split==="tb",','A.tb=t&&Y0.split==="tb"&&!window.__big,','大屏固定左右分割')
j=r(j,'He(!(t&&Y0.split==="tb"))','He(!(t&&Y0.split==="tb"&&!window.__big))','大屏固定左右分割')
j=r(j,'if(!_r.st&&yy()&&!N1.ready){By(1)','if(!_r.st&&yy()&&!N1.ready&&!(Y7&&P.stage!=="pick")){By(1)','雙人跳過選裝備')
j=r(j,'(b("#pickGo").textContent=Yv("開始對戰"),Ac())','(b("#pickGo").textContent=Y7?"開始對戰":Yv("開始對戰"),Ac())','按鈕文字')
j=r(j,'function iQ(t,e){var r=[A.players[0]].concat(A.players.slice(1).sort(','function iQ(t,e){var u=A.players[t]||A.players[0],r=[u].concat(A.players.filter(function(x){return x!==u}).sort(','每邊的分數列自己排第一')
j=r(j,"""s.innerHTML='<div class="t">'+E4(o?f.avid:H.id,ke(f))""","""s.innerHTML='<div class="t">'+E4(o||t?f.avid:H.id,ke(f))""",'P2 頭像')
j=r(j,'var e=A.players[0],r=e.team===t,n=t>=0?rQ(t):null;n?_4(0,r?"回合勝利":"回合結束",(r?"你":ke(n))+" 拿下這回合　"+(A.score[t]||0)+" 分",3,r?"win":"lose"):_4(0,"平手","這回合沒有人得分",3,"go"),o1(r?"win":t<0?"beep":"lose")',
 'for(var n=t>=0?rQ(t):null,i=0,r;i<Q3();i++)r=A.players[i].team===t,n?_4(i,r?"回合勝利":"回合結束",(r?"你":ke(n))+" 拿下這回合　"+(A.score[t]||0)+" 分",3,r?"win":"lose"):_4(i,"平手","這回合沒有人得分",3,"go");o1(n&&n.i<Q3()?"win":t<0?"beep":"lose")','兩邊都顯示回合結果')
j=r(j,'a.textContent=n?"勝利！":"第 "+r+" 名",a.style.color=n?"":"#C9CAD9",b("#resS").innerHTML=\'<span class="sA">\'+(A.score[e.team]||0)','A.two&&(e=t[0],n=!0);a.textContent=A.two?ke(e)+" 獲勝！":n?"勝利！":"第 "+r+" 名",a.style.color=n?"":"#C9CAD9",b("#resS").innerHTML=\'<span class="sA">\'+(A.score[e.team]||0)','雙人結算')
j=r(j,'if(A.fa){var t=A.fa.src==="queue";I3.go=A.sea?A.sea.k:"",Zr(),t?Lw():fr(!1,!1,null,"ffa");return}','if(A.fa){var t=A.fa.src==="queue",w=A.two;I3.go=A.sea?A.sea.k:"",Zr(),t?Lw():fr(w,!1,null,"ffa");return}','再來一局')
# 排位的雙人同機：兩個人同隊，其他八個是電腦，不走線上配對
j=r(j,'function kA(t){var e=H.pro;','b("#rk2").addEventListener("click",function(){kA(!0)});function kA(t){var e=H.pro;','排位雙人入口')
j=r(j,'X1.two=!1,b("#rkOv").classList.remove("show"),He(!0),sP()','X1.two=!!t,b("#rkOv").classList.remove("show"),He(!0),t?(X1.fa=!1,X1.few="雙人同機",cP()):sP()','排位雙人直接開')
j=r(j,'X1.two?2:1,function(a){DA(a,{','X1.two?2:1,function(a){if(X1.two){X1.mp=a;b("#rkSearch").classList.remove("show");My(!0,!1,"rk");return}DA(a,{','投完地圖後兩人選槍')
j=r(j,'if(qr==="ffa"){fQ(Y0.map,Y7);return}','if(qr==="ffa"){fQ(Y0.map,Y7);return}if(qr==="rk"){tU(X1.mp);return}','排位雙人開打')
j=r(j,'fr(Y7,vc,null,qr)}});var jt=','qr==="rk"?(X1.slots=null,b("#pick").classList.remove("show"),ye()):fr(Y7,vc,null,qr)}});var jt=','排位雙人按返回')
# 移動搖桿：底座固定在原本的位置，只有中間的桿子動（和 Ultra v5.9.3 一樣）。按在底座附近，從底座中心算方向；按在別的地方，從按下的那一點算
i=j.index('function lH(t){');k=j.index('function Gp(t){var e=Y1[t];e.jb.style.display',i)
assert 'r.joy.ox=r.joy.x-i*n/f' in j[i:k],'搖桿'
j=j[:i]+('function lH(t){var e=Y1[t],n=ar[t].joy,r=e.jh.getBoundingClientRect(),g=Gs(),a=n.x,i=n.y,o,f,s,c;'
 'n.k=r.width?r.width/(2*g+16):1,n.r=g*n.k,n.hx=r.width?r.left+r.width/2:a,n.hy=r.width?r.top+r.height/2:i,o=a-n.hx,f=i-n.hy,'
 'o*o+f*f<Math.pow(n.r*1.35,2)?(n.ox=n.hx,n.oy=n.hy):(n.ox=a,n.oy=i),s=kv(t,n.hx,n.hy),c=Math.abs(n.k-1)<.01?"":"scale("+n.k+")",'
 'e.jb.style.left=s[0]+"px",e.jb.style.top=s[1]+"px",e.jb.style.webkitTransform=e.jb.style.transform=e.jk.style.webkitTransform=e.jk.style.transform=c,'
 'e.jb.style.display=e.jk.style.display="block",e.jh.style.display="none",uH(t)}'
 'function uH(t){var e=Y1[t],r=ar[t].joy,n=r.r||Gs(),a=bt[t].rot?-1:1,i=(r.x-r.ox)*a,o=(r.y-r.oy)*a,f=Math.sqrt(i*i+o*o),s=kv(t,r.hx,r.hy);'
 'f>n&&(i*=n/f,o*=n/f),e.jk.style.left=s[0]+i+"px",e.jk.style.top=s[1]+o+"px"}')+j[k:]
j=r(j,'f.joy.id!==null){var c=Gs(),','f.joy.id!==null){var c=f.joy.r||Gs(),','搖桿行程')
# 少畫看不到的東西（cull.js）
cu=open(here+'/cull.js',encoding='utf8').read();cu=re.sub(r'/\*.*?\*/','',cu,flags=re.S);cu=re.sub(r'\n\s*','',cu)
assert not re.search(r'\bbg(V|F|M|T|C|D|Box|Boxes|Pl|Low|Sort|Map|Idx|FF)\b',j)
j=r(j,'var xf="u4:";',cu+'var xf="u4:";','放函式 2')
j=r(j,'function FF(t,e,r,n,a,i,o,f,s,c,l){','function FF(t,e,r,n,a,i,o,f,s,c,l){if(window.__big&&A.state==="play")bgPl(i3,Q1,D1,t.pos);try{return bgFF(t,e,r,n,a,i,o,f,s,c,l)}finally{bgV=bgF=0}}function bgFF(t,e,r,n,a,i,o,f,s,c,l){','角色在不在畫面裡')
j=r(j,'function T6(t,e,r,n,a){','function T6(t,e,r,n,a){if(bgV){q1(0),M4||t2(S2);return}','畫面外的槍')
j=r(j,'j1=E1&&E1.b[c1];m0(),h.useProgram(r)','j1=E1&&E1.b[c1];m0();if(bgV){t2(S2);return}h.useProgram(r)','畫面外的角色')
j=r(j,'return qb[r]={st:i.length?Y4(i,o):null,dyn:f}','n={st:i.length?Y4(i,o):null,dyn:f};window.__big&&n.st&&(n.st.lo=bgLow(i,o,Y4),n.st.mi=bgLow(i,o,Y4,bgM));return qb[r]=n','簡化的槍')
j=r(j,'return ev[n]=Y4(a,i)}','ev[n]=Y4(a,i);window.__big&&!e&&(ev[n].lo=bgLow(a,i,Y4),ev[n].mi=bgLow(a,i,Y4,bgM));return ev[n]}','簡化的零件')
j=r(j,'i.st&&((M4===1?Yx:t2)(i.st),f=Xu(e,"dark")','var bp=!M4&&A.state==="play",bs=bp&&i.st&&(bgF?i.st.lo:i.st.mi)||i.st;i.st&&((M4===1?Yx:t2)(bs),f=Xu(e,"dark")','遠處用簡化的槍')
j=r(j,'h.uniform3f($1.uCol,1,1,1),h.drawElements(h.TRIANGLES,i.st.n,h.UNSIGNED_SHORT,0));for(var c=0;c<i.dyn.length','h.uniform3f($1.uCol,1,1,1),h.drawElements(h.TRIANGLES,bs.n,h.UNSIGNED_SHORT,0));for(var c=0;c<i.dyn.length','遠處用簡化的槍')
j=r(j,'var C=M4===1?oR(o):Vs(o);if(','var C=M4===1?oR(o):Vs(o);bp&&(C=(bgF?C.lo:C.mi)||C);if(','遠處用簡化的零件')
j=r(j,'m.a=n1(Z0,f1,i0));','m.a=n1(Z0,f1,i0),window.__big&&(m.a=bgSort(m.a)));','場外分區')
j=r(j,'t1.set(k0,0),G0=i0.slice();','t1.set(k0,0),m.k=k0.length/10,m.b=null,G0=i0.slice();','場外分區')
j=r(j,'h.disable(h.CULL_FACE),h.drawArrays(h.TRIANGLES,0,f),$.n)','h.disable(h.CULL_FACE),m.a&&m.a.R?bgMap(h,Z0,f1,m.a.R,m.k,s,f,m.b):h.drawArrays(h.TRIANGLES,0,f),$.n)','只畫看得到的場外')
j=r(j,'h.bufferData(h.ELEMENT_ARRAY_BUFFER,u1.i,h.STATIC_DRAW)});var B0=Ra.ani("ch.a")','h.bufferData(h.ELEMENT_ARRAY_BUFFER,u1.i,h.STATIC_DRAW);window.__big&&v1===1&&(bgC=bgIdx(h,u1.v,u1.i,t.ln,t.bb,.045),bgD=bgIdx(h,u1.v,u1.i,t.ln,t.bb,.022))});var B0=Ra.ani("ch.a")','更簡單的角色')
j=r(j,'h.bindBuffer(h.ELEMENT_ARRAY_BUFFER,y5?y5.ib:i[c1])','h.bindBuffer(h.ELEMENT_ARRAY_BUFFER,y5?y5.ib:bgF&&c1&&!E0.arms&&bgC?(s1=(bgF>1?bgC:bgD).n,(bgF>1?bgC:bgD).b):i[c1])','更簡單的角色')
j=r(j,'f=t1.length/10,s=(k0.length+m.a.length)/10,','f=t1.length/10,m.b=window.__big?bgBoxes(i0,t1):null,s=(k0.length+m.a.length)/10,','場內分塊')
# 5. index.html：big.js 放在主要樣式的後面
i=h.index('</style>',h.index('<style>*{box-sizing'))+8
b=open(here+'/big.js','rb').read();bn='big-'+hashlib.sha256(b).hexdigest()[:10]+'.js'
h=h[:i]+'<script src="js/%s"></script>'%bn+h[i:]
gb=j.encode();gn='g2-'+hashlib.sha256(gb).hexdigest()[:10]+'.js'
h=h.replace(os.path.basename(g),gn)
os.remove(g);open(d+'/js/'+gn,'wb').write(gb);open(d+'/js/'+bn,'wb').write(b);open(d+'/index.html','w',encoding='utf8').write(h)
print('完成',gn,bn)
