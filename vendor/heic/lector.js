// Convierte una foto a JPG o PNG en segundo plano, para que la página no se pare.
// Primero prueba con el propio navegador (Safari ya abre HEIC) y, si no sabe, carga libheif.
var lib=null;
function heif(){
  if(!lib)lib=new Promise(function(ok){importScripts("libheif.js");ok(libheif({locateFile:function(n){return new URL(n,self.location.href).href}}))}).then(function(m){return m.ready||m});
  return lib;
}
// El iPhone guarda los colores en Display P3. Se pasan a sRGB, que se ve igual en cualquier sitio.
function esP3(u){
  var t="Display P3",n=Math.min(u.length,300000);
  for(var i=0;i<n;i++)if(u[i]===68){
    for(var paso=1;paso<3;paso++){var k=1;while(k<t.length&&u[i+k*paso]===t.charCodeAt(k))k++;if(k===t.length)return true}
  }
  return false;
}
function aSrgb(d){
  var lin=new Float32Array(256),gam=new Uint8ClampedArray(4097),i;
  for(i=0;i<256;i++){var v=i/255;lin[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
  for(i=0;i<4097;i++){var l=i/4096;gam[i]=255*(l<=.0031308?l*12.92:1.055*Math.pow(l,1/2.4)-.055)}
  function g(x){return gam[x<=0?0:x>=1?4096:x*4096+.5|0]}
  for(i=0;i<d.length;i+=4){
    var r=lin[d[i]],v2=lin[d[i+1]],b=lin[d[i+2]];
    d[i]=g(1.22494*r-.22494*v2);d[i+1]=g(-.04206*r+1.04206*v2);d[i+2]=g(-.01964*r-.07864*v2+1.09828*b);
  }
}
async function conLibheif(buf){
  var L=await heif(),dec=new L.HeifDecoder(),u=new Uint8Array(buf),fotos=dec.decode(u);
  if(!fotos.length)throw Error("heic");
  try{
    var f=fotos.find(function(x){return x.is_primary&&x.is_primary()})||fotos[0],w=f.get_width(),h=f.get_height();
    var d=await new Promise(function(ok,ko){f.display({data:new Uint8ClampedArray(w*h*4),width:w,height:h},function(r){r?ok(r.data):ko(Error("heic"))})});
    if(esP3(u))aSrgb(d);
    var c=new OffscreenCanvas(w,h);c.getContext("2d").putImageData(new ImageData(d,w,h),0,0);return c;
  }finally{fotos.forEach(function(x){if(x.free)x.free()})}
}
onmessage=async function(e){
  try{
    var file=e.data.file,tipo=e.data.tipo,b=null;
    try{b=await createImageBitmap(file)}catch(x){}
    if(!b)b=await conLibheif(await file.arrayBuffer());
    var w=b.width,h=b.height,c=new OffscreenCanvas(w,h),x=c.getContext("2d");
    if(tipo==="image/jpeg"){x.fillStyle="#fff";x.fillRect(0,0,w,h)}
    x.drawImage(b,0,0);
    var k=Math.max(88/w,88/h),m=new OffscreenCanvas(88,88);m.getContext("2d").drawImage(b,(88-w*k)/2,(88-h*k)/2,w*k,h*k);
    if(b.close)b.close();
    var blob=await c.convertToBlob({type:tipo,quality:.92}),mini=await m.convertToBlob({type:"image/jpeg",quality:.8});
    c.width=c.height=1;
    postMessage({blob:blob,mini:mini});
  }catch(err){postMessage({error:String(err&&err.message||err)})}
};
