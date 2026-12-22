const admin="admin" in document.body.dataset, coaches=["B1","B2","B3","B4"];
const TY={1:["LB","Lower"],2:["MB","Middle"],3:["UB","Upper"],4:["LB","Lower"],5:["MB","Middle"],6:["UB","Upper"],7:["SL","Side Lower"],0:["SU","Side Upper"]};
const ty=n=>TY[n%8];
const $=id=>document.getElementById(id);
let seats={},cur="B1",loaded=false,authed=false,rows={},pw=localStorage.getItem("pw")||"";
const chain={},timers={},pend={},failed={},stat={};
const nums=c=>Object.keys(seats).filter(k=>k.startsWith(c+"-")).map(k=>+k.slice(3)).sort((a,b)=>a-b);
const line=s=>(s.from||s.to)?(s.from||"?")+" → "+(s.to||"?"):"";
const msg=t=>{$("msg").textContent=t};
function banner(t){const b=$("bad");b.textContent=t;b.hidden=!t;if(t){const r=document.createElement("button");r.textContent="Retry";r.onclick=retry;b.append(" ",r)}}

async function api(body){
 const r=await fetch("/api/seats",{method:"POST",headers:{"content-type":"application/json","x-admin-password":pw},body:JSON.stringify(body)});
 if(r.status===401){authed=false;showLogin("Wrong password. Try again.");throw new Error("pw")}
 if(!r.ok)throw new Error("fail");
 return r.json();
}
function setStatus(id,t,bad){stat[id]=[t,bad];const r=rows[id];if(r){const s=r.querySelector(".st");s.textContent=t;s.className="st"+(bad?" bad":"")}}
function queue(id){
 pend[id]=(pend[id]||0)+1;delete failed[id];setStatus(id,"Saving…");
 chain[id]=(chain[id]||Promise.resolve()).then(()=>api({id,data:seats[id]||null})).then(()=>{
  if(--pend[id]<=0){delete pend[id];setStatus(id,"Saved ✓");if(!Object.keys(failed).length)banner("")}
 }).catch(()=>{
  pend[id]--;if(pend[id]<=0)delete pend[id];failed[id]=1;
  setStatus(id,"NOT SAVED ✗",true);banner("Not saved! Check the password and that the server is running.");
 });
}
function retry(){for(const id in failed)queue(id)}

function add(n){const id=cur+"-"+n;seats[id]={name:"",from:"",to:""};queue(id);draw()}
function seat(n){
 const s=seats[cur+"-"+n],el=document.createElement("button");
 el.className="seat"+(s?" book":"")+(s&&s.name?" named":"");el.id="s"+n;
 el.disabled=!s&&!(admin&&authed);
 el.innerHTML="<b></b><span></span>";
 el.firstChild.textContent=n+" "+ty(n)[0];el.lastChild.textContent=s?(s.name||"no name"):"";
 el.onclick=()=>{
  const id=cur+"-"+n;
  if(!admin)return openSheet(id);
  if(!seats[id])add(n);
  const r=rows[id];if(r){r.scrollIntoView({block:"center"});r.querySelector("input").focus()}};
 return el}
function makeRow(id){
 const n=+id.slice(3),r=document.createElement("div");r.className="row";
 r.innerHTML='<div class="top"><b>Seat '+n+'</b> <small>'+ty(n)[1]+' ('+ty(n)[0]+')</small><span class="st"></span></div>'+(admin
  ?'<input class="name" placeholder="Passenger name" aria-label="Name"><div class="two"><input class="from" placeholder="Boarding (pickup)" aria-label="Boarding"><input class="to" placeholder="Destination" aria-label="Destination"></div><div class="two"><button class="sv">Save</button><button class="del">Delete</button></div>'
  :'<div class="val"></div>');
 if(admin){
  const go=()=>{clearTimeout(timers[id]);delete timers[id];queue(id)};
  r.querySelectorAll("input").forEach(i=>i.oninput=()=>{
   seats[id]={name:r.querySelector(".name").value,from:r.querySelector(".from").value,to:r.querySelector(".to").value};
   $("s"+n).replaceWith(seat(n));counts();setStatus(id,"Typing…");
   clearTimeout(timers[id]);timers[id]=setTimeout(go,500)});
  r.querySelector(".sv").onclick=go;
  const b=r.querySelector(".del");
  b.onclick=()=>{
   if(b.textContent==="Delete"){b.textContent="Tap again to delete";setTimeout(()=>b.textContent="Delete",3000);return}
   clearTimeout(timers[id]);delete timers[id];delete seats[id];queue(id);draw()};
 }else r.onclick=()=>openSheet(id);
 if(stat[id])setStatus(id,...stat[id]);
 return r}
function counts(){
 let t=0,d=0;
 for(const c of coaches){const a=nums(c),k=a.filter(n=>seats[c+"-"+n].name).length;t+=a.length;d+=k;$("t"+c).textContent=k+"/"+a.length}
 $("count").textContent=d+" of "+t+" names"}
function draw(){
 [...$("tabs").children].forEach(x=>x.className=x.dataset.c===cur?"on":"");
 const co=$("coach");co.innerHTML='<div class="end">Coach '+cur+' · seat 1 end</div>';
 for(let s=1;s<=72;s+=8){
  const bay=document.createElement("div");bay.className="bay";
  [0,1,2,null,6,3,4,5,null,7].forEach(o=>bay.append(o===null?document.createElement("i"):seat(s+o)));
  co.append(bay)}
 $("lh").textContent=cur+" names";if(admin)$("addlbl").textContent="Add seats to "+cur;
 const list=$("list"),a=nums(cur);
 if(list.dataset.c!==cur){list.innerHTML="";rows={};list.dataset.c=cur}
 for(const id in rows)if(!seats[id]){rows[id].remove();delete rows[id]}
 a.forEach((n,x)=>{
  const id=cur+"-"+n,s=seats[id];
  if(!rows[id])rows[id]=makeRow(id);
  const r=rows[id];
  if(list.children[x]!==r)list.insertBefore(r,list.children[x]||null);
  if(admin)r.querySelectorAll("input").forEach(i=>{if(i!==document.activeElement)i.value=s[i.className]||""});
  else r.querySelector(".val").textContent=(s.name||"No name yet")+(line(s)?"  ·  "+line(s):"")});
 counts()}
for(const c of coaches){const x=document.createElement("button");x.dataset.c=c;x.innerHTML=c+'<small id="t'+c+'"></small>';x.onclick=()=>{cur=c;draw()};$("tabs").append(x)}
$("copy").onclick=async()=>{
 const text="13202 LTT-Rajgir Exp, 10/01/2027\n"+coaches.map(c=>"\n"+c+"\n"+nums(c).map(n=>{const s=seats[c+"-"+n];return n+" "+ty(n)[0]+" - "+(s.name||"")+(line(s)?" ("+line(s)+")":"")}).join("\n")).join("\n");
 try{await navigator.clipboard.writeText(text);$("copy").textContent="Copied ✓"}catch(e){$("out").hidden=false;$("out").value=text;$("out").select()}};

function openSheet(id){
 const s=seats[id];if(!s)return;const n=+id.slice(3),c=id.slice(0,2);
 let sh=$("sheet");if(!sh){sh=document.createElement("div");sh.id="sheet";document.body.append(sh)}
 sh.innerHTML='<div class="card"><button class="x">✕</button><h3></h3><p class="sub"></p><dl></dl></div>';
 sh.querySelector("h3").textContent="Coach "+c+" · Seat "+n;
 sh.querySelector(".sub").textContent=ty(n)[1]+" berth ("+ty(n)[0]+")";
 const dl=sh.querySelector("dl");
 [["Passenger",s.name],["Boarding (pickup)",s.from],["Destination",s.to]].forEach(([k,v])=>{
  const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=k;dd.textContent=v||"—";dl.append(dt,dd)});
 sh.hidden=false;
 sh.onclick=e=>{if(e.target===sh||e.target.className==="x")sh.hidden=true}}

function showLogin(t){const l=$("login");if(!l)return;l.hidden=false;$("lmsg").textContent=t||"";$("lpw").focus();draw()}
async function login(){
 pw=$("lpw").value;
 try{await api({check:true});authed=true;localStorage.setItem("pw",pw);$("login").hidden=true;draw()}
 catch(e){if(e.message!=="pw")$("lmsg").textContent="Cannot reach the server."}}
async function load(){
 try{
  const r=await fetch("/api/seats",{cache:"no-store"});if(!r.ok)throw 0;
  const next=(await r.json()).seats||{};
  for(const id in {...pend,...failed,...timers})if(seats[id])next[id]=seats[id];else delete next[id];
  seats=next;if(!loaded){loaded=true;msg("")}
  draw();
 }catch(e){if(!loaded)msg("Cannot load seats. Is the server running? Reload the page.")}
}
if(admin){
 $("lbtn").onclick=login;$("lpw").onkeydown=e=>{if(e.key==="Enter")login()};
 if(pw){api({check:true}).then(()=>{authed=true;$("login").hidden=true;draw()}).catch(()=>showLogin())}else showLogin();
}
draw();load();setInterval(()=>{if(!document.hidden)load()},15000);

if(admin){
 const addSeats=()=>{
  const txt=$("addin").value,want=new Set(),bad=[];
  for(const part of txt.split(/[,\s]+/).filter(Boolean)){
   const m=part.match(/^(\d{1,2})(?:-(\d{1,2}))?$/);
   if(!m){bad.push(part);continue}
   const a=+m[1],b=m[2]?+m[2]:a;
   if(a<1||b>72||a>b){bad.push(part);continue}
   for(let n=a;n<=b;n++)want.add(n)}
  const fresh=[...want].filter(n=>!seats[cur+"-"+n]),have=want.size-fresh.length;
  fresh.forEach(n=>{const id=cur+"-"+n;seats[id]={name:"",from:"",to:""};queue(id)});
  draw();
  $("addmsg").textContent=(fresh.length?"Added "+fresh.length+" seat(s) to "+cur+": "+fresh.join(", ")+". ":"Nothing added. ")+(have?have+" already existed. ":"")+(bad.length?"Skipped invalid: "+bad.join(", "):"");
  if(fresh.length){$("addin").value="";const r=rows[cur+"-"+fresh[0]];if(r){r.scrollIntoView({block:"center"});r.querySelector(".name").focus()}}
 };
 $("addbtn").onclick=addSeats;$("addin").onkeydown=e=>{if(e.key==="Enter")addSeats()};
}
