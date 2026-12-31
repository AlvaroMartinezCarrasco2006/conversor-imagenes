// Comprime un PDF sin subirlo a ningún sitio. Usa pdf-lib (vendor/pdflib) para abrirlo y volver a guardarlo.
// Solo se tocan las fotos: se reducen al tamaño al que se ven en la página y se guardan en JPG.
// El texto, los enlaces y los formularios se quedan como estaban.
(function(){
var L=window.PDFLib,N=function(s){return L.PDFName.of(s)};
var PESO_MINIMO=8192;

// ---------- Leer lo que hay dentro ----------
// Devuelve los datos sin comprimir. Si lo de dentro es un JPG, se para ahí y lo dice.
function abre(ctx,s){
  var f=ctx.lookup(s.dict.get(N("Filter"))),ps=ctx.lookup(s.dict.get(N("DecodeParms"))),datos=s.getContents(),r={jpg:false};
  var fs=!f?[]:f instanceof L.PDFArray?f.asArray().map(function(x){return ctx.lookup(x)}):[f];
  for(var i=0;i<fs.length;i++){
    var n=fs[i].asString(),p=ps instanceof L.PDFArray?ctx.lookup(ps.get(i)):i?null:ps;
    if(!(p instanceof L.PDFDict))p=null;
    if(n==="/DCTDecode"){if(i<fs.length-1||p)return null;r.jpg=true;break}
    if(["/FlateDecode","/LZWDecode","/ASCII85Decode","/ASCIIHexDecode","/RunLengthDecode"].indexOf(n)<0)return null;
    var d=ctx.obj({Filter:fs[i]});if(p)d.set(N("DecodeParms"),p);
    datos=L.decodePDFRawStream(L.PDFRawStream.of(d,datos)).decode();
    if(p)datos=predictor(ctx,datos,p);
    if(!datos)return null;
  }
  r.datos=datos;return r;
}
function num(ctx,d,k,def){var v=ctx.lookup(d.get(N(k)));return v instanceof L.PDFNumber?v.asNumber():def}
// Deshace el filtro que usan los PNG para comprimir mejor.
function predictor(ctx,u,p){
  var t=num(ctx,p,"Predictor",1);if(t<2)return u;
  var bits=num(ctx,p,"BitsPerComponent",8),col=num(ctx,p,"Colors",1),bpp=Math.max(1,bits*col>>3),fila=Math.ceil(num(ctx,p,"Columns",1)*col*bits/8),x,y;
  if(t===2){
    if(bits!==8)return null;
    u=u.slice();for(y=0;y<u.length;y+=fila)for(x=bpp;x<fila;x++)u[y+x]+=u[y+x-bpp];
    return u;
  }
  var n=Math.floor((u.length+fila)/(fila+1)),o=new Uint8Array(n*fila);
  for(y=0;y<n;y++){
    var e=y*(fila+1),m=u[e++],s=y*fila;
    for(x=0;x<fila;x++){
      var a=x<bpp?0:o[s+x-bpp],b=y?o[s+x-fila]:0,c=x<bpp||!y?0:o[s+x-fila-bpp],v=u[e+x]||0;
      if(m===1)v+=a;else if(m===2)v+=b;else if(m===3)v+=a+b>>1;
      else if(m===4){var q=a+b-c,pa=Math.abs(q-a),pb=Math.abs(q-b),pc=Math.abs(q-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?b:c}
      o[s+x]=v;
    }
  }
  return o;
}
// Cuántos colores por punto usa la imagen: 1 (gris), 3 (color) o una paleta. Lo demás (imprenta, tintas) no se toca.
function color(ctx,cs){
  cs=ctx.lookup(cs);
  if(cs instanceof L.PDFName)return{"/DeviceGray":{n:1},"/DeviceRGB":{n:3}}[cs.asString()]||null;
  if(!(cs instanceof L.PDFArray)||!cs.size())return null;
  var t=String(ctx.lookup(cs.get(0)));
  if(t==="/CalGray")return{n:1};
  if(t==="/CalRGB")return{n:3};
  if(t==="/ICCBased"){var s=ctx.lookup(cs.get(1)),n=s&&s.dict?num(ctx,s.dict,"N",0):0;return n===1||n===3?{n:n}:null}
  if(t==="/Indexed"){
    var b=color(ctx,cs.get(1)),p=ctx.lookup(cs.get(3));if(!b||b.paleta||!p)return null;
    var u=p instanceof L.PDFRawStream?(abre(ctx,p)||{}).datos:p.asBytes();
    return u?{n:1,paleta:u,base:b.n,cs:cs.get(1)}:null;
  }
  return null;
}
// Un JPG de dentro del PDF: cuántos colores tiene. También le quita el aviso de giro, porque en un PDF no cuenta.
function limpiaJpg(u){
  var trozos=[],i=2,n=0;
  if(u[0]!==255||u[1]!==216)return null;
  trozos.push(u.subarray(0,2));
  while(i+4<=u.length){
    if(u[i]!==255)return null;
    if(u[i+1]===255){i++;continue}
    var m=u[i+1],l=u[i+2]<<8|u[i+3];
    if(m===218)break;
    if(m>=192&&m<=207&&m!==196&&m!==200&&m!==204)n=u[i+9];
    if(m!==225&&m!==226)trozos.push(u.subarray(i,i+2+l));
    i+=2+l;
  }
  trozos.push(u.subarray(i));
  return n?{n:n,blob:new Blob(trozos,{type:"image/jpeg"})}:null;
}

// ---------- A qué tamaño se ve cada foto ----------
function por(a,b){return[a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3],a[4]*b[0]+a[5]*b[2]+b[4],a[4]*b[1]+a[5]*b[3]+b[5]]}
// Recorre las órdenes de dibujo y avisa de cada "pon esta imagen" con su posición.
function recorre(u,mat,dibuja){
  var i=0,n=u.length,pila=[],ops=[];
  function hueco(c){return c<=32}
  function fin(c){return c<=32||c===40||c===41||c===60||c===62||c===91||c===93||c===47||c===37||c===123||c===125}
  while(i<n){
    var c=u[i];
    if(hueco(c)){i++;continue}
    if(c===37){while(i<n&&u[i]!==10&&u[i]!==13)i++;continue}
    if(c===40){for(var h=0;i<n;i++){if(u[i]===92)i++;else if(u[i]===40)h++;else if(u[i]===41&&!--h){i++;break}}continue}
    if(c===60&&u[i+1]!==60){while(i<n&&u[i]!==62)i++;i++;continue}
    if(c!==47&&fin(c)){i++;continue}
    var a=i++;while(i<n&&!fin(u[i]))i++;
    var t="";for(var j=a;j<i;j++)t+=String.fromCharCode(u[j]);
    if(c===47||c===43||c===45||c===46||c>=48&&c<=57){ops.push(t);if(ops.length>8)ops.shift();continue}
    if(t==="q")pila.push(mat);
    else if(t==="Q")mat=pila.pop()||mat;
    else if(t==="cm"){var m=ops.slice(-6).map(Number);if(m.length===6&&m.every(isFinite))mat=por(m,mat)}
    else if(t==="Do"){if(ops.length)dibuja(ops[ops.length-1],mat)}
    else if(t==="ID"){ // imagen metida entre las órdenes: se salta entera
      for(i++;i<n&&!(u[i]===69&&u[i+1]===73&&hueco(u[i-1])&&(i+2>=n||hueco(u[i+2])));)i++;
      i+=2;
    }
    ops=[];
  }
}
function medidas(ctx,doc){
  var ve=new Map(),gasto=0;
  function mira(u,res,mat,hondo){
    if((gasto+=u.length+100)>6e7)throw Error("dibujo demasiado grande");
    var xs=res&&ctx.lookup(res.get(N("XObject")));if(!(xs instanceof L.PDFDict))return;
    recorre(u,mat,function(nombre,m){
      var ref=xs.get(L.PDFName.of(nombre.slice(1))),o=ctx.lookup(ref);if(!(o instanceof L.PDFRawStream))return;
      var sub=String(ctx.lookup(o.dict.get(N("Subtype"))));
      if(sub==="/Image"){
        var v=ve.get(ref)||[0,0];ve.set(ref,[Math.max(v[0],Math.hypot(m[0],m[1])),Math.max(v[1],Math.hypot(m[2],m[3]))]);
      }else if(sub==="/Form"&&hondo<6){
        var d=abre(ctx,o),mm=ctx.lookup(o.dict.get(N("Matrix"))),r=ctx.lookup(o.dict.get(N("Resources")));
        if(mm instanceof L.PDFArray&&mm.size()===6)m=por(mm.asArray().map(function(x){return ctx.lookup(x).asNumber()}),m);
        if(d&&d.datos)mira(d.datos,r instanceof L.PDFDict?r:res,m,hondo+1);
      }
    });
  }
  // Si alguna página no se entiende, mejor no fiarse de ninguna medida que dejar una foto demasiado pequeña.
  try{doc.getPages().forEach(function(p){
    var c=ctx.lookup(p.node.get(N("Contents"))),us=[],l=0;
    (c instanceof L.PDFArray?c.asArray():c?[c]:[]).forEach(function(x){x=ctx.lookup(x);if(!x)return;var d=abre(ctx,x);us.push(d.datos);l+=d.datos.length+1});
    var u=new Uint8Array(l),o=0;us.forEach(function(x){u.set(x,o);o+=x.length;u[o++]=10});
    var k=num(ctx,p.node,"UserUnit",1);
    mira(u,p.node.Resources(),[k,0,0,k,0,0],0);
  })}catch(e){return new Map()}
  return ve;
}

// ---------- Hacer cada foto más pequeña ----------
function lienzo(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c}
function aJpg(c,cal){return new Promise(function(ok){c.toBlob(function(b){b&&b.type==="image/jpeg"?b.arrayBuffer().then(function(a){ok(new Uint8Array(a))}):ok(null)},"image/jpeg",cal)})}
function encoge(im,w,h){
  var c=lienzo(w,h),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);
  x.imageSmoothingQuality="high";x.drawImage(im,0,0,w,h);return c;
}
function desdePuntos(u,w,h,col){
  var d=new ImageData(w,h),o=d.data,n=w*h,i,j;
  if(u.length<n*col.n)return null;
  for(i=0,j=0;i<n;i++,j+=4){
    if(col.paleta){var p=u[i]*col.base;o[j]=col.paleta[p];o[j+1]=col.paleta[col.base===3?p+1:p];o[j+2]=col.paleta[col.base===3?p+2:p]}
    else if(col.n===3){o[j]=u[i*3];o[j+1]=u[i*3+1];o[j+2]=u[i*3+2]}
    else o[j]=o[j+1]=o[j+2]=u[i];
    o[j+3]=255;
  }
  return createImageBitmap(d);
}
function medidaNueva(w,h,visto,ppp){
  // Si no se sabe a qué tamaño se ve, se supone que ocupa la hoja entera.
  var a=visto||(w>h?[842,595]:[595,842]),k=Math.min(1,Math.max(a[0]/72*ppp/w,a[1]/72*ppp/h));
  if(k>.9)k=1;
  k=Math.min(k,Math.sqrt(16e6/(w*h)));
  return[Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))];
}
function normal(ctx,d){var v=ctx.lookup(d.get(N("Decode")));return!v||/^\[ (0 1 )+\]$/.test(String(v))}
// La transparencia de una foto. Si no hay nada transparente, sobra y se quita.
async function transparencia(ctx,foto,ref,visto,ppp){
  var s=ctx.lookup(ref),d=s.dict,w=num(ctx,d,"Width",0),h=num(ctx,d,"Height",0);
  if(num(ctx,d,"BitsPerComponent",0)!==8||!normal(ctx,d)||w*h>6e7)return;
  var r=abre(ctx,s);if(!r||r.jpg||r.datos.length<w*h)return;
  if(r.datos.subarray(0,w*h).every(function(v){return v===255})){foto.dict.delete(N("SMask"));return}
  var t=medidaNueva(w,h,visto,ppp);if(t[0]===w&&t[1]===h)return;
  var im=await desdePuntos(r.datos,w,h,{n:1}),c=encoge(im,t[0],t[1]);im.close();
  var p=c.getContext("2d").getImageData(0,0,t[0],t[1]).data,u=new Uint8Array(t[0]*t[1]);
  for(var i=0;i<u.length;i++)u[i]=p[i*4];
  c.width=c.height=0;
  var nd=d.clone(ctx),z=ctx.flateStream(u);
  if(z.getContents().length>=s.getContents().length)return;
  nd.delete(N("DecodeParms"));nd.set(N("Filter"),N("FlateDecode"));nd.set(N("Width"),L.PDFNumber.of(t[0]));nd.set(N("Height"),L.PDFNumber.of(t[1]));
  if(ref instanceof L.PDFRef)ctx.assign(ref,L.PDFRawStream.of(nd,z.getContents()));
}
async function foto(ctx,ref,visto,op){
  var s=ctx.lookup(ref),d=s.dict,w=num(ctx,d,"Width",0),h=num(ctx,d,"Height",0),sm=d.get(N("SMask")),ms=ctx.lookup(sm);
  if(!(w>0&&h>0)||w*h>6e7||num(ctx,d,"BitsPerComponent",0)!==8||!normal(ctx,d)||ctx.lookup(d.get(N("Mask")))instanceof L.PDFArray)return;
  if(ms instanceof L.PDFRawStream){if(ms.dict.get(N("Matte")))return;await transparencia(ctx,s,sm,visto,op.ppp)}
  if(s.getContents().length<PESO_MINIMO)return;
  var col=color(ctx,d.get(N("ColorSpace"))),r=col&&abre(ctx,s),im=null;if(!r)return;
  if(r.jpg){
    var j=col.paleta?null:limpiaJpg(r.datos);if(!j||j.n!==col.n)return;
    im=await createImageBitmap(j.blob,{colorSpaceConversion:"none"});
  }else im=await desdePuntos(r.datos,w,h,col);
  if(!im)return;
  var t=medidaNueva(w,h,visto,op.ppp),c=encoge(im,t[0],t[1]);im.close();
  var u=await aJpg(c,op.cal);c.width=c.height=0;
  // Si la foto apenas mejora, se deja la original, que tiene más calidad.
  if(!u||u.length>s.getContents().length*.9)return;
  var nd=s.dict.clone(ctx),cs=col.paleta?col.base===3?col.cs:null:col.n===3?d.get(N("ColorSpace")):null;
  nd.delete(N("DecodeParms"));nd.delete(N("Decode"));nd.set(N("Filter"),N("DCTDecode"));nd.set(N("ColorSpace"),cs||N("DeviceRGB"));
  nd.set(N("Width"),L.PDFNumber.of(t[0]));nd.set(N("Height"),L.PDFNumber.of(t[1]));
  ctx.assign(ref,L.PDFRawStream.of(nd,u));
}

// ---------- Tirar lo que sobra ----------
// Muchos programas dejan dentro versiones antiguas que ya no usa nadie.
function limpia(ctx){
  var vivos=new Set(),cola=[ctx.trailerInfo.Root,ctx.trailerInfo.Info];
  while(cola.length){
    var o=cola.pop();
    if(o instanceof L.PDFRef){if(vivos.has(o))continue;vivos.add(o);o=ctx.lookup(o)}
    if(!o)continue;
    if(o instanceof L.PDFArray)o.asArray().forEach(function(x){cola.push(x)});
    else{var d=o instanceof L.PDFDict?o:o.dict;if(d instanceof L.PDFDict)d.entries().forEach(function(e){cola.push(e[1])})}
  }
  ctx.enumerateIndirectObjects().forEach(function(e){
    if(!vivos.has(e[0])){ctx.delete(e[0]);return}
    var s=e[1];
    if(s instanceof L.PDFRawStream&&!s.dict.get(N("Filter"))&&s.getContents().length>300&&String(s.dict.get(N("Type")))!=="/Metadata"){
      var z=ctx.flateStream(s.getContents()).getContents();
      if(z.length<s.getContents().length){var d=s.dict.clone(ctx);d.set(N("Filter"),N("FlateDecode"));d.delete(N("DecodeParms"));ctx.assign(e[0],L.PDFRawStream.of(d,z))}
    }
  });
}

// op: ppp (puntos por pulgada), cal (calidad del JPG, de 0 a 1), clave, sigue(hechas, total), que devuelve false para parar
window.comprimePdf=async function(datos,op){
  var doc=await L.PDFDocument.load(datos,{updateMetadata:false,ignoreEncryption:true,preserveXFA:true});
  if(doc.isEncrypted)doc=await L.PDFDocument.load(datos,{updateMetadata:false,password:op.clave||"",preserveXFA:true});
  var ctx=doc.context,firma=false,mascaras=new Set(),fotos=[];
  ctx.enumerateIndirectObjects().forEach(function(e){
    var o=e[1],d=o.dict instanceof L.PDFDict?o.dict:o instanceof L.PDFDict?o:null;if(!d)return;
    if(d.get(N("ByteRange")))firma=true;
    if(d.get(N("SMask"))instanceof L.PDFRef)mascaras.add(d.get(N("SMask")));
    if(d.get(N("Mask"))instanceof L.PDFRef)mascaras.add(d.get(N("Mask")));
    if(o instanceof L.PDFRawStream&&String(ctx.lookup(d.get(N("Subtype"))))==="/Image")fotos.push(e[0]);
  });
  fotos=fotos.filter(function(r){return!mascaras.has(r)});
  var ve=medidas(ctx,doc);
  for(var i=0;i<fotos.length;i++){
    if(op.sigue&&op.sigue(i+1,fotos.length)===false)return null;
    try{await foto(ctx,fotos[i],ve.get(fotos[i]),op)}catch(e){} // una foto rara se queda como estaba
  }
  limpia(ctx);
  return{datos:await doc.save({rewrite:true,useObjectStreams:true,addDefaultPage:false,updateFieldAppearances:false}),firma:firma};
};
})();
