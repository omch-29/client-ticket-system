// Run locally (or on Render): MONGODB_URI="..." ADMIN_PASSWORD=pass node local-server.js
const fs0=require("fs"),path0=require("path");
try{for(const l of fs0.readFileSync(path0.join(__dirname,".env"),"utf8").split(/\r?\n/)){const m=l.match(/^\s*([A-Za-z_]\w*)\s*=\s*(.*?)\s*$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].replace(/^(["'])(.*)\1$/,"$2")}}catch(e){}
const http=require("http"),fs=require("fs"),path=require("path");
const {handle}=require("./lib/handler");
const PORT=process.env.PORT||3000,PUB=path.join(__dirname,"public");
const TYPES={".html":"text/html",".js":"text/javascript",".css":"text/css"};
http.createServer((req,res)=>{
 const u=req.url.split("?")[0];
 if(u==="/api/seats"){
  let body="";req.on("data",c=>{body+=c;if(body.length>1e5)req.destroy()});
  return req.on("end",async()=>{
   const o=await handle(req.method,req.headers,body);
   res.writeHead(o.status,{"content-type":"application/json","cache-control":"no-store"});res.end(JSON.stringify(o.json))});
 }
 const f=u==="/"?"/index.html":u==="/admin"?"/admin.html":u;
 const p=path.join(PUB,path.normalize(f));
 if(!p.startsWith(PUB)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404);return res.end("Not found")}
 res.writeHead(200,{"content-type":TYPES[path.extname(p)]||"text/plain"});fs.createReadStream(p).pipe(res);
}).listen(PORT,()=>console.log("Running on http://localhost:"+PORT+"  admin: /admin  admin password: "+(process.env.ADMIN_PASSWORD||"(NOT SET)")+"  MongoDB: "+(process.env.MONGODB_URI?"URL set":"MONGODB_URI NOT SET")));
