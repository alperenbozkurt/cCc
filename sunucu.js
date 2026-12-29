// Bagimliliksiz yerel sunucu. YouTube oynaticisi file:// uzerinden calismadigi icin gerekli.
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const KOK=__dirname,PORT=+process.env.PORT||8128;
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.bin':'application/octet-stream'};
const s=http.createServer((q,r)=>{
  let y; try{y=decodeURIComponent(new URL(q.url,'http://x').pathname)}catch{r.writeHead(400);return r.end()}
  if(y==='/')y='/index.html';
  // disariya yalniz oyunun kendi dosyalari acik
  if(!/^\/(index\.html|oyun\.css|(js|lib|varlik)\/[\w.\/-]+)$/.test(y)||y.includes('..')){r.writeHead(404);return r.end('yok')}
  const f=path.join(KOK,y);
  if(!f.startsWith(KOK+path.sep)){r.writeHead(403);return r.end()}
  fs.stat(f,(e,i)=>{ if(e||!i.isFile()){r.writeHead(404);return r.end('yok')}
    r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Content-Length':i.size,'Cache-Control':'no-cache','Referrer-Policy':'strict-origin-when-cross-origin'});
    fs.createReadStream(f).pipe(r)});
});
const ac=()=>{const u=`http://localhost:${PORT}/`;console.log('Kurt Dansi:',u);if(process.argv.includes('--ac'))spawn('cmd',['/c','start','',u],{detached:true,stdio:'ignore'}).unref()};
s.on('error',e=>{if(e.code==='EADDRINUSE'){ac();setTimeout(()=>process.exit(0),500)}else throw e});
s.listen(PORT,'127.0.0.1',ac);
