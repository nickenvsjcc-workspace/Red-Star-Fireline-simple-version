/* 大屏用的地圖著色器。從原本的著色器改出來，所以之後改顏色、改材質都會跟著變。
   原本每個像素要即時算幾十次 3D 雜訊，這裡改成讀一張 256×256 的雜訊圖。 */
function mapLite(s){
  var a=s.indexOf("float h(vec3 p)"),b=s.indexOf("float s1("),c=s.indexOf("if(bs>0.003)"),e=s.indexOf("float sh=shd()"),k="float ro=.8";
  if(a<0||b<a||c<b||e<c||s.indexOf(k)<0)return s;
  s=s.slice(0,a)+
    "uniform sampler2D uNz;vec3 gA;vec2 pj(vec3 p){return gA.y>.7?p.xz:gA.x>gA.z?p.zy:p.xy;}"+
    "float n(vec3 p){return texture2D(uNz,pj(p)*.0625).g;}float fb(vec3 p){return texture2D(uNz,pj(p)*.0625).r;}\n"+
    s.slice(b,c)+s.slice(e);
  return s.replace(k,"gA=abs(N);float ro=.8");
}
/* 可以無縫接起來的雜訊圖：紅色是三層疊加（對應 fb），綠色是一層（對應 n） */
function mapNoise(h){
  var S=256,d=new Uint8Array(S*S*4),x,y;
  function hs(i,j,m,z){i=(i%m+m)%m;j=(j%m+m)%m;var q=Math.sin(i*127.1+j*311.7+z*74.7)*43758.5453;return q-Math.floor(q);}
  function v(x,y,m,z){var u=x*m/S,w=y*m/S,i=Math.floor(u),j=Math.floor(w);u-=i;w-=j;u=u*u*(3-2*u);w=w*w*(3-2*w);
    var a=hs(i,j,m,z),b=hs(i+1,j,m,z),c=hs(i,j+1,m,z),e=hs(i+1,j+1,m,z);return a+(b-a)*u+(c-a)*w+(a-b-c+e)*u*w;}
  for(y=0;y<S;y++)for(x=0;x<S;x++){var o=(y*S+x)*4;d[o]=255*(.5*v(x,y,16,1)+.25*v(x,y,32,2)+.125*v(x,y,64,3));d[o+1]=255*v(x,y,16,4);d[o+3]=255;}
  var t=h.createTexture();h.activeTexture(h.TEXTURE7);h.bindTexture(h.TEXTURE_2D,t);h.texImage2D(h.TEXTURE_2D,0,h.RGBA,S,S,0,h.RGBA,h.UNSIGNED_BYTE,d);h.generateMipmap(h.TEXTURE_2D);
  h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MIN_FILTER,h.LINEAR_MIPMAP_NEAREST);h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MAG_FILTER,h.LINEAR);
  h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_S,h.REPEAT);h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_T,h.REPEAT);
  h.activeTexture(h.TEXTURE0);return t;
}
