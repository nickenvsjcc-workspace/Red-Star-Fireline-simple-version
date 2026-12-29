/* 少畫看不到的東西（ES5）：畫面外的角色、槍、場外景物不送進顯示晶片；遠處的槍改用簡化模型。只影響畫面，不影響判定 */
var bgV=0,bgF=0,bgM=.0035,bgT=new Float32Array(16);
/* 方塊有沒有在畫面裡：八個角都在同一側外面就是沒有 */
function bgBox(P,V,a,b){
  var i,j,k,x,y,z,w,o=[0,0,0,0,0],M=bgT;
  for(i=0;i<4;i++)for(j=0;j<4;j++)M[i*4+j]=P[j]*V[i*4]+P[4+j]*V[i*4+1]+P[8+j]*V[i*4+2]+P[12+j]*V[i*4+3];
  for(k=0;k<8;k++){
    x=k&1?b[0]:a[0];y=k&2?b[1]:a[1];z=k&4?b[2]:a[2];
    w=M[3]*x+M[7]*y+M[11]*z+M[15];
    i=M[0]*x+M[4]*y+M[8]*z+M[12];j=M[1]*x+M[5]*y+M[9]*z+M[13];
    if(i<-w)o[0]++;if(i>w)o[1]++;if(j<-w)o[2]++;if(j>w)o[3]++;if(w<=0)o[4]++;
  }
  return o[0]<8&&o[1]<8&&o[2]<8&&o[3]<8&&o[4]<8;
}
/* 角色：身體中心往外 2.6 公尺的方塊，槍和倒地姿勢都包得住 */
function bgPl(P,V,E,p){
  var r=2.6,x=p[0],y=p[1]+1,z=p[2],d=Math.sqrt((x-E.x)*(x-E.x)+(z-E.z)*(z-E.z));
  bgV=!bgBox(P,V,[x-r,y-r,z-r],[x+r,y+r,z+r]);
  d*=2.1445/P[5];bgF=d>20?2:d>11?1:0;   /* 開鏡放大時照放大後的距離算 */
}
/* 簡化模型：同一小格裡的頂點併成一個 */
function bgLow(t,e,Y,mid){
  if(e.length<360)return null;
  var S=mid||.014,c={},m,q=[],i,j,k,a,n=t.length/9,id=new Int32Array(n),v=[],x=[],u={},d={},g;
  for(i=0;i<n;i++){
    k=Math.round(t[i*9]/S)+","+Math.round(t[i*9+1]/S)+","+Math.round(t[i*9+2]/S);
    m=c[k];if(m===undefined){m=c[k]=q.length;q.push([0,0,0,0]);}
    id[i]=m;a=q[m];a[0]+=t[i*9];a[1]+=t[i*9+1];a[2]+=t[i*9+2];a[3]++;
  }
  for(i=0;i<e.length;i+=3){
    a=[id[e[i]],id[e[i+1]],id[e[i+2]]];
    if(a[0]===a[1]||a[1]===a[2]||a[0]===a[2])continue;
    /* 併完以後的面向，跟原本反過來的不要 */
    var A=q[a[0]],B=q[a[1]],C=q[a[2]],ux=B[0]/B[3]-A[0]/A[3],uy=B[1]/B[3]-A[1]/A[3],uz=B[2]/B[3]-A[2]/A[3],wx=C[0]/C[3]-A[0]/A[3],wy=C[1]/C[3]-A[1]/A[3],wz=C[2]/C[3]-A[2]/A[3],
      nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,L=Math.sqrt(nx*nx+ny*ny+nz*nz);
    if(L<1e-7)continue;
    j=a[0]<a[1]&&a[0]<a[2]?0:a[1]<a[2]?1:2;g=a[j]+"_"+a[(j+1)%3]+"_"+a[(j+2)%3];if(d[g])continue;d[g]=1;
    for(j=0;j<3;j++){
      k=e[i+j]*9;g=Math.sqrt(t[k+3]*t[k+3]+t[k+4]*t[k+4]+t[k+5]*t[k+5])||1;if(mid){L=g;nx=t[k+3];ny=t[k+4];nz=t[k+5];}
      m=a[j]+"|"+Math.round(nx/L*(mid?6:3))+","+Math.round(ny/L*(mid?6:3))+","+Math.round(nz/L*(mid?6:3))+"|"+Math.round(t[k+6]*24)+","+Math.round(t[k+7]*24)+","+Math.round(t[k+8]*24)+"|"+g.toFixed(1);
      if(u[m]===undefined){u[m]=v.length/9;A=q[a[j]];v.push(A[0]/A[3],A[1]/A[3],A[2]/A[3],nx/L*g,ny/L*g,nz/L*g,t[k+6],t[k+7],t[k+8]);}
      x.push(u[m]);
    }
  }
  return x.length&&x.length<e.length*(mid?.85:.7)?Y(v,x):null;
}
/* 場外景物分成 40 公尺見方的格子，每格記下範圍，看不到的格子不畫 */
function bgSort(t){
  var n=t.length/30,B={},K=[],R=[],o=[],i,k,j,p,x,z,a,b;
  for(i=0;i<n;i++){p=i*30;x=Math.floor((t[p]+t[p+10]+t[p+20])/120+.5);z=Math.floor((t[p+2]+t[p+12]+t[p+22])/120+.5);k=(z+50)*100+(z&1?99-(x+50):x+50);if(!B[k]){B[k]=[];K.push(k);}B[k].push(p);}
  K.sort(function(a,b){return a-b;});
  for(k=0;k<K.length;k++){
    a=[1e9,1e9,1e9];b=[-1e9,-1e9,-1e9];z=o.length/10;n=B[K[k]];
    for(i=0;i<n.length;i++)for(j=0;j<30;j++){x=t[n[i]+j];o.push(x);p=j%10;if(p<3){if(x<a[p])a[p]=x;if(x>b[p])b[p]=x;}}
    R.push([z,o.length/10-z,a,b]);
  }
  o.R=R;return o;
}
function bgMap(h,P,V,R,k,s,f,B){
  var i,q=-1,e=0,b;
  for(i=0;i<B.length;i++){b=B[i];if(!b[1])continue;
    if(bgBox(P,V,b[2],b[3])){if(q>=0&&b[0]-e<400)e=b[0]+b[1];else{if(q>=0)h.drawArrays(4,q,e-q);q=b[0];e=q+b[1];}}}
  if(q>=0)h.drawArrays(4,q,e-q);q=-1;
  for(i=0;i<R.length;i++)if(bgBox(P,V,R[i][2],R[i][3])){if(q>=0&&R[i][0]===e)e+=R[i][1];else{if(q>=0)h.drawArrays(4,k+q,e-q);q=R[i][0];e=q+R[i][1];}}
  if(q>=0)h.drawArrays(4,k+q,e-q);
  h.drawArrays(4,s,f-s);
}
/* 每塊掩體在頂點裡的範圍；直接從頂點算大小，頂上的管子也包得住 */
function bgBoxes(L,a){
  return L.map(function(o){var i,j,v,m=[1e9,1e9,1e9],n=[-1e9,-1e9,-1e9];for(i=o._v;i<o._v+o._n;i++)for(j=0;j<3;j++){v=a[i*10+j];if(v<m[j])m[j]=v;if(v>n[j])n[j]=v;}return [o._v,o._n,m,n];});
}
/* 二十公尺外的角色：精簡模型再併一次，只換索引，動作照舊 */
var bgC=null,bgD=null;
function bgIdx(h,v,ix,ln,bb,S){
  var d=new DataView(v.buffer,v.byteOffset,v.byteLength),n=v.byteLength/20,c={},id=new Uint16Array(n),i,j,k,q=0,o=[],N=[],a,b,e,s=[bb[1][0]-bb[0][0],bb[1][1]-bb[0][1],bb[1][2]-bb[0][2]];
  for(i=0;i<n;i++){k="";for(j=0;j<3;j++)k+=Math.round(d.getUint16(i*20+j*2,true)/65535*s[j]/S)+",";k+=d.getUint8(i*20+12)+","+d.getUint8(i*20+15);if(c[k]===undefined)c[k]=i;id[i]=c[k];}
  for(j=0;j<ln.length;j++){
    k=o.length;var u={};
    for(i=0;i<ln[j];i++,q+=3){a=id[ix[q]];b=id[ix[q+1]];e=id[ix[q+2]];if(a===b||b===e||a===e)continue;var y=a<b&&a<e?a+"_"+b+"_"+e:b<e?b+"_"+e+"_"+a:e+"_"+a+"_"+b;if(u[y])continue;u[y]=1;o.push(a,b,e);}
    N.push((o.length-k)/3);
  }
  var r={n:N,b:h.createBuffer()};h.bindBuffer(h.ELEMENT_ARRAY_BUFFER,r.b);h.bufferData(h.ELEMENT_ARRAY_BUFFER,new Uint16Array(o),h.STATIC_DRAW);return r;
}
