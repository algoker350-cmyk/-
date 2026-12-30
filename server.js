// الخادم: يعرض التطبيق ويستقبل طلبات /api/material
const http=require('http'),fs=require('fs'),path=require('path'),material=require('./api');
const CODE=process.env.APP_CODE,PORT=process.env.PORT||3000;
if(!process.env.ANTHROPIC_API_KEY||!CODE){console.error('لازم تحدد ANTHROPIC_API_KEY و APP_CODE');process.exit(1)}
http.createServer(async(req,res)=>{
 const send=(s,b,t='application/json; charset=utf-8')=>{res.writeHead(s,{'content-type':t});res.end(b)};
 if(req.method==='GET'&&(req.url==='/'||req.url==='/index.html'))return send(200,fs.readFileSync(path.join(__dirname,'public','index.html')),'text/html; charset=utf-8');
 if(req.method!=='POST'||req.url!=='/api/material')return send(404,'{}');
 if(req.headers['x-app-code']!==encodeURIComponent(CODE))return send(401,'{}');
 try{let body='';for await(const c of req){body+=c;if(body.length>4000)return send(413,'{}')}
  send(200,JSON.stringify(await material(JSON.parse(body))))
 }catch(e){console.error(e.message);send(502,'{}')}
}).listen(PORT,()=>console.log('مطبخي شغال على المنفذ '+PORT));
