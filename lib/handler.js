// Shared by local-server.js (local / Render) and api/seats.js (Vercel).
const {MongoClient}=require("mongodb");
let dbp;
function getDb(){
  if(!process.env.MONGODB_URI)throw new Error("MONGODB_URI not set");
  if(!dbp)dbp=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:8000}).connect()
    .then(c=>c.db(process.env.DB_NAME||"seatnames")).catch(e=>{dbp=null;throw e});
  return dbp;
}
const r=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const BOOKED={B1:[57,60,65,68],B2:[57,60,65,68],B3:[...r(1,8),...r(11,16),...r(57,72)],B4:[5,6]};
const defaults=()=>Object.keys(BOOKED).flatMap(c=>BOOKED[c].map(n=>({_id:c+"-"+n,name:"",from:(c==="B4"||(c==="B3"&&(n===15||n===16)))?"Khandwa":"",to:""})));

async function seed(db){
  const meta=db.collection("meta");
  if(await meta.findOne({_id:"seeded"}))return;
  try{await meta.insertOne({_id:"seeded"})}catch(e){if(e.code===11000)return;throw e}
  await db.collection("seats").insertMany(defaults(),{ordered:false}).catch(()=>{});
}
// returns {status, json}
async function handle(method,headers,body){
  try{
    const db=await getDb(),seats=db.collection("seats");
    if(method==="GET"){
      await seed(db);
      const o={};for(const d of await seats.find().toArray())o[d._id]={name:d.name||"",from:d.from||"",to:d.to||""};
      return{status:200,json:{seats:o}};
    }
    if(method!=="POST")return{status:405,json:{}};
    if(!process.env.ADMIN_PASSWORD||headers["x-admin-password"]!==process.env.ADMIN_PASSWORD)return{status:401,json:{error:"Wrong password"}};
    const b=typeof body==="string"?JSON.parse(body||"{}"):(body||{});
    if(b.check)return{status:200,json:{ok:true}};
    if(typeof b.id!=="string"||!/^B[1-4]-\d{1,2}$/.test(b.id))return{status:400,json:{error:"Bad seat"}};
    if(b.data===null)await seats.deleteOne({_id:b.id});
    else await seats.updateOne({_id:b.id},{$set:{name:String(b.data.name||"").slice(0,80),from:String(b.data.from||"").slice(0,40),to:String(b.data.to||"").slice(0,40)}},{upsert:true});
    return{status:200,json:{ok:true}};
  }catch(e){console.error(e.message);return{status:500,json:{error:"Server error: "+e.message}}}
}
module.exports={handle};
