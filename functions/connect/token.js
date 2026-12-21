const headers={"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type, authorization","cache-control":"no-store"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const fail=(error,status=400)=>json({error},status);
const hash=async value=>{const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("")};
export async function onRequestOptions(){return new Response(null,{status:204,headers})}
export async function onRequestPost({request,env}){
 if(!env.DB)return fail("Database not configured. Bind the D1 database as DB.",503);
 let data={};
 try{const type=request.headers.get("content-type")||"";if(type.includes("application/x-www-form-urlencoded"))data=Object.fromEntries(new URLSearchParams(await request.text()).entries());else data=await request.json()}catch{return fail("Invalid token request.")}
 const username=String(data.username||data.email||"").trim().toLowerCase();const password=String(data.password||"");
 if(!username||!password)return fail("username and password are required.");
 const account=await env.DB.prepare("SELECT id,password_hash FROM players WHERE username=?").bind(username).first();
 if(!account||account.password_hash!==await hash(password))return fail("invalid_grant",401);
 const token=crypto.randomUUID()+crypto.randomUUID();
 await env.DB.prepare("INSERT INTO sessions(token_hash,player_id,expires_at) VALUES(?,?,?)").bind(await hash(token),account.id,new Date(Date.now()+30*86400000).toISOString()).run();
 return json({access_token:token,token_type:"Bearer",expires_in:2592000,refresh_token:token,scope:data.scope||"offline_access"});
}
