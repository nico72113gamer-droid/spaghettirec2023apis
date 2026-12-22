const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type, authorization","cache-control":"no-store"}});
const enc=s=>new TextEncoder().encode(s);
async function passwordHash(password,salt){
 const key=await crypto.subtle.importKey("raw",enc(password),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc(salt),iterations:210000,hash:"SHA-256"},key,256);
 return [...new Uint8Array(bits)].map(v=>v.toString(16).padStart(2,"0")).join("");
}
const token=()=>crypto.randomUUID().replaceAll("-","")+crypto.randomUUID().replaceAll("-","");
const now=()=>new Date().toISOString();
export async function onRequest({request,env}){
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type, authorization"}});
 if(request.method!=="POST")return json({error:"method_not_allowed"},405);
 if(!env.DB)return json({error:"database_not_configured",message:"Bind the Cloudflare D1 database as DB and run schema.sql."},503);
 let b={};
 try{
  const type=request.headers.get("content-type")||"";
  b=type.includes("application/x-www-form-urlencoded")||type.includes("multipart/form-data")
   ?Object.fromEntries(new URLSearchParams(await request.text()))
   :await request.json();
 }catch{return json({error:"invalid_request",error_description:"Send a JSON or form-encoded request body."},400)}
 const username=String(b.username||b.email||b.UserName||"").trim().toLowerCase();
 const password=String(b.password||b.Password||"");
 if(!username||!password)return json({error:"invalid_grant",error_description:"Username and password are required."},400);
 const account=await env.DB.prepare("SELECT id,username,display_name,password_hash,password_salt,is_guest FROM players WHERE username=?").bind(username).first();
 if(!account||!account.password_hash||await passwordHash(password,account.password_salt)!==account.password_hash)
  return json({error:"invalid_grant",error_description:"Invalid username or password."},401);
 const access=token(),hashBytes=await crypto.subtle.digest("SHA-256",enc(access));
 const hash=[...new Uint8Array(hashBytes)].map(v=>v.toString(16).padStart(2,"0")).join("");
 await env.DB.prepare("INSERT INTO sessions(token_hash,player_id,expires_at,created_at) VALUES(?,?,?,?)")
  .bind(hash,account.id,new Date(Date.now()+30*86400000).toISOString(),now()).run();
 return json({access_token:access,token_type:"Bearer",expires_in:2592000,refresh_token:access,scope:String(b.scope||"offline_access"),account:{id:account.id,username:account.username,displayName:account.display_name,isGuest:!!account.is_guest}});
}
