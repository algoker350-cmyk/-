// الخادم: يعرض التطبيق ويستقبل طلبات /api/material
const http=require('http'),fs=require('fs'),path=require('path'),material=require('./api');
const ROOT=path.join(__dirname,'public');
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.wasm':'application/wasm','.glb':'model/gltf-binary'};
const CODE=process.env.APP_CODE,PORT=process.env.PORT||3000;
if(!process.env.ANTHROPIC_API_KEY||!CODE){console.error('لازم تحدد ANTHROPIC_API_KEY و APP_CODE');process.exit(1)}
http.createServer(async(req,res)=>{
 const send=(s,b,t='application/json; charset=utf-8')=>{res.writeHead(s,{'content-type':t});res.end(b)};
 // الملفات الثابتة من مجلد public
 if(req.method==='GET'||req.method==='HEAD'){
  let file;try{file=decodeURIComponent(req.url.split('?')[0])}catch{return send(400,'{}')}
  if(file.includes('\0')||file.split(/[\/\\]/).some(p=>p.startsWith('.')))return send(404,'{}');
  file=path.join(ROOT,file.endsWith('/')?file+'index.html':file);
  if(!file.startsWith(ROOT+path.sep))return send(404,'{}');
  return fs.readFile(file,(e,data)=>e?send(404,'{}'):send(200,data,TYPES[path.extname(file).toLowerCase()]||'application/octet-stream'));
 }
 if(req.method!=='POST'||req.url!=='/api/material')return send(404,'{}');
 if(req.headers['x-app-code']!==encodeURIComponent(CODE))return send(401,'{}');
 try{let body='';for await(const c of req){body+=c;if(body.length>4000)return send(413,'{}')}
  send(200,JSON.stringify(await material(JSON.parse(body))))
 }catch(e){console.error(e.message);send(502,'{}')}
}).listen(PORT,()=>console.log('مطبخي شغال على المنفذ '+PORT));
