const {handle}=require("../lib/handler");
module.exports=async(req,res)=>{
  const out=await handle(req.method,req.headers,req.body);
  res.setHeader("Cache-Control","no-store");
  res.status(out.status).json(out.json);
};
