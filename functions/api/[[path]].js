const MAIN="https://spaghrec2023.nico72113gamer.workers.dev";
const json=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","access-control-allow-methods":"GET, POST, PATCH, OPTIONS","access-control-allow-headers":"content-type, authorization","cache-control":"no-store"}});
const fail=(e,s=400)=>json({error:e},s), now=()=>new Date().toISOString(), uid=()=>crypto.randomUUID();
const enc=s=>new TextEncoder().encode(s);
async function digest(s){const b=await crypto.subtle.digest("SHA-256",enc(s));return [...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,"0")).join("")}
async function passwordHash(password,salt){const key=await crypto.subtle.importKey("raw",enc(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc(salt),iterations:210000,hash:"SHA-256"},key,256);return [...new Uint8Array(bits)].map(v=>v.toString(16).padStart(2,"0")).join("")}
const token=()=>uid().replaceAll("-","")+uid().replaceAll("-","");
async function body(req){try{return await req.json()}catch{return null}}
async function auth(req,env){const raw=(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");if(!raw||!env.DB)return null;return env.DB.prepare("SELECT p.id,p.username,p.display_name,p.bio,p.is_guest,p.created_at FROM sessions s JOIN players p ON p.id=s.player_id WHERE s.token_hash=? AND s.expires_at>?").bind(await digest(raw),now()).first()}
async function issue(env,playerId){const t=token();await env.DB.prepare("INSERT INTO sessions(token_hash,player_id,expires_at,created_at) VALUES(?,?,?,?)").bind(await digest(t),playerId,new Date(Date.now()+30*86400000).toISOString(),now()).run();return t}
const publicPlayer=p=>({id:p.id,username:p.username,displayName:p.display_name,isGuest:!!p.is_guest});
const routes=[
["GET","/api/v1/status","Health and version"],["GET","/api/v1/catalog","Route catalog"],["POST","/api/v1/device/connect","Automatically approve a guest device"],["POST","/api/v1/auth/register","Create account"],["POST","/api/v1/auth/login","Sign in"],["POST","/api/v1/auth/logout","Revoke session"],["GET","/api/v1/me","Current player"],["GET","/api/v1/players","Search players"],["PATCH","/api/v1/players","Update own profile"],["GET","/api/v1/rooms","List rooms"],["POST","/api/v1/rooms","Create room"],["GET","/api/v1/friends","List friends"],["POST","/api/v1/friends/requests","Send friend request"],["GET","/api/v1/poll","Current poll"],["POST","/api/v1/poll/vote","Vote"],["GET","/api/v1/challenges","Challenges"],["GET","/api/v1/store","Store catalog"],["GET","/api/v1/stats","Server stats"],["GET","/api/versioncheck/v4","Client version check"],["GET","/api/config/v2","Client configuration"],["POST","/connect/token","OAuth-style account token"],["GET","/api/accounts/me","Compatibility account profile"],["GET","/api/avatar/v2","Compatibility avatar"],["GET","/api/equipment/v1/getUnlocked","Compatibility unlocked equipment"]];
async function handle(req,env){
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET, POST, PATCH, OPTIONS","access-control-allow-headers":"content-type, authorization"}});
 const u=new URL(req.url),p=u.pathname.replace(/\/$/,"")||"/",m=req.method,d=env.DB;
 if(p==="/api/v1/status"&&m==="GET")return json({name:"Spaghetti Rec 2023 API",status:"online",version:"2.0.0",mainServer:env.MAIN_SERVER||MAIN,database:d?"connected":"missing",timestamp:now()});
 if(p==="/api/v1/catalog"&&m==="GET")return json({routes:routes.map(([method,path,description])=>({method,path,description,implemented:true})),mainServer:env.MAIN_SERVER||MAIN});
 if(p==="/api/versioncheck/v4"&&(m==="GET"||m==="POST"))return json({version:"2023.0.0",latestVersion:"2023.0.0",minimumVersion:"2023.0.0",isUpdateRequired:false,updateRequired:false,message:"Spaghetti Rec 2023"});
 if(p==="/api/config/v2"&&m==="GET"){const base=new URL(req.url).origin;return json({environment:"production",apiBaseUrl:base+"/api/",authBaseUrl:base+"/connect/",mainServer:env.MAIN_SERVER||MAIN,features:{accounts:true,guestDeviceConnect:true,avatars:true,equipment:true,rooms:true,friends:true},maintenance:false})}
 if(!d)return fail("D1 database is not configured. Bind a database as DB and execute schema.sql.",503);
 if(p==="/api/v1/device/connect"&&m==="POST"){
  const b=await body(req);const device=String(b?.deviceId||b?.device_id||b?.deviceIdentifier||b?.deviceUniqueIdentifier||b?.installId||req.headers.get("x-device-id")||req.headers.get("x-install-id")||"").trim();
  if(device.length<8||device.length>200)return fail("A deviceId between 8 and 200 characters is required.");
  const dh=await digest("spaghetti-rec-device:"+device);
  let player=await d.prepare("SELECT p.id,p.username,p.display_name,p.bio,p.is_guest,p.created_at FROM device_connections dc JOIN players p ON p.id=dc.player_id WHERE dc.device_hash=?").bind(dh).first();
  if(player){await d.prepare("UPDATE device_connections SET last_seen=?,connection_count=connection_count+1 WHERE device_hash=?").bind(now(),dh).run();}
  else{
   const pid=uid(),username="guest_"+dh.slice(0,12),display="Guest "+dh.slice(0,5);
   try{await d.batch([d.prepare("INSERT INTO players(id,username,display_name,password_hash,password_salt,bio,is_guest,device_hash,created_at) VALUES(?,?,?,NULL,NULL,'',1,?,?)").bind(pid,username,display,dh,now()),d.prepare("INSERT INTO device_connections(device_hash,player_id,last_seen) VALUES(?,?,?)").bind(dh,pid,now())]);}
   catch{return fail("Could not provision this device. Try again.",500)}
   player={id:pid,username,display_name:display,bio:"",is_guest:1,created_at:now()};
  }
  const access=await issue(env,player.id);
  return json({approved:true,connected:true,connectionStatus:"approved",access_token:access,token_type:"Bearer",expires_in:2592000,player:publicPlayer(player)},200);
 }
 if(p==="/api/v1/auth/register"&&m==="POST"){
  const b=await body(req),username=String(b?.username||"").trim().toLowerCase(),pw=String(b?.password||"");
  if(!/^[a-z0-9_]{3,24}$/.test(username)||pw.length<10||pw.length>128)return fail("Username must be 3–24 letters, numbers or underscores; password must be 10–128 characters.");
  if(await d.prepare("SELECT id FROM players WHERE username=?").bind(username).first())return fail("Username already exists.",409);
  const salt=uid(),pid=uid(),display=String(b.displayName||username).slice(0,32);
  await d.prepare("INSERT INTO players(id,username,display_name,password_hash,password_salt,bio,is_guest,created_at) VALUES(?,?,?,?,?,'',0,?)").bind(pid,username,display,await passwordHash(pw,salt),salt,now()).run();
  const access=await issue(env,pid);return json({access_token:access,token_type:"Bearer",expires_in:2592000,player:{id:pid,username,displayName:display,isGuest:false}},201);
 }
 if(p==="/api/v1/auth/login"&&m==="POST"){
  const b=await body(req),username=String(b?.username||b?.email||"").toLowerCase(),pw=String(b?.password||"");
  const a=await d.prepare("SELECT id,username,display_name,password_hash,password_salt,is_guest FROM players WHERE username=?").bind(username).first();
  if(!a||!a.password_hash||await passwordHash(pw,a.password_salt)!==a.password_hash)return fail("Invalid username or password.",401);
  const access=await issue(env,a.id);return json({access_token:access,token_type:"Bearer",expires_in:2592000,player:publicPlayer(a)});
 }
 if(p==="/connect/token"&&m==="POST"){
  let b={};try{b=(req.headers.get("content-type")||"").includes("application/x-www-form-urlencoded")?Object.fromEntries(new URLSearchParams(await req.text())):await req.json()}catch{return fail("Invalid token request.")}
  const a=await d.prepare("SELECT id,username,display_name,password_hash,password_salt,is_guest FROM players WHERE username=?").bind(String(b.username||b.email||"").toLowerCase()).first();
  if(!a||!a.password_hash||await passwordHash(String(b.password||""),a.password_salt)!==a.password_hash)return fail("invalid_grant",401);
  const access=await issue(env,a.id);return json({access_token:access,token_type:"Bearer",expires_in:2592000,refresh_token:access,scope:b.scope||"offline_access"});
 }
 if(p==="/api/v1/auth/logout"&&m==="POST"){const raw=(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");if(raw)await d.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(raw)).run();return json({ok:true})}
 const me=await auth(req,env);
 if(p==="/api/v1/me"&&m==="GET")return me?json({player:me}):fail("Sign in required.",401);
 if(p==="/api/accounts/me"&&m==="GET")return me?json({accountId:me.id,id:me.id,username:me.username,displayName:me.display_name,isGuest:!!me.is_guest,isJunior:false}):fail("Sign in required.",401);
 if(p==="/api/avatar/v2"&&m==="GET")return me?json({accountId:me.id,playerId:me.id,username:me.username,displayName:me.display_name,avatar:{accountId:me.id,playerId:me.id,items:[],colors:{},imageName:""},items:[],colors:{}}):fail("Sign in required.",401);
 if(p==="/api/equipment/v1/getUnlocked"&&m==="GET")return me?json({accountId:me.id,playerId:me.id,unlocked:[],items:[],equipment:[]}):fail("Sign in required.",401);
 if(p==="/api/v1/players"&&m==="GET"){const q=(u.searchParams.get("q")||"").slice(0,32);const r=await d.prepare("SELECT id,username,display_name,bio,is_guest,created_at FROM players WHERE username LIKE ? OR display_name LIKE ? ORDER BY username LIMIT 50").bind("%"+q+"%","%"+q+"%").all();return json({players:r.results})}
 if(p==="/api/v1/players"&&m==="PATCH"){if(!me)return fail("Sign in required.",401);const b=await body(req);await d.prepare("UPDATE players SET display_name=?,bio=? WHERE id=?").bind(String(b?.displayName||me.display_name).slice(0,32),String(b?.bio??me.bio).slice(0,240),me.id).run();return json({ok:true})}
 if(p==="/api/v1/rooms"&&m==="GET"){const r=await d.prepare("SELECT id,name,description,owner_id,created_at FROM rooms ORDER BY created_at DESC LIMIT 100").all();return json({rooms:r.results})}
 if(p==="/api/v1/rooms"&&m==="POST"){if(!me)return fail("Sign in required.",401);const b=await body(req);const name=String(b?.name||"").trim();if(!name||name.length>60)return fail("Room name must be 1–60 characters.");const rid=uid();await d.prepare("INSERT INTO rooms(id,name,description,owner_id,created_at) VALUES(?,?,?,?,?)").bind(rid,name,String(b.description||"").slice(0,500),me.id,now()).run();return json({room:{id:rid,name,description:b.description||"",ownerId:me.id}},201)}
 if(p==="/api/v1/friends"&&m==="GET"){if(!me)return fail("Sign in required.",401);const r=await d.prepare("SELECT p.id,p.username,p.display_name,f.status FROM friends f JOIN players p ON p.id=CASE WHEN f.sender_id=? THEN f.receiver_id ELSE f.sender_id END WHERE (f.sender_id=? OR f.receiver_id=?) AND f.status='accepted'").bind(me.id,me.id,me.id).all();return json({friends:r.results})}
 if(p==="/api/v1/friends/requests"&&m==="POST"){if(!me)return fail("Sign in required.",401);const b=await body(req),target=await d.prepare("SELECT id FROM players WHERE username=?").bind(String(b?.username||"").toLowerCase()).first();if(!target||target.id===me.id)return fail("Player not found.");try{await d.prepare("INSERT INTO friends(sender_id,receiver_id,status,created_at) VALUES(?,?,?,?)").bind(me.id,target.id,"pending",now()).run()}catch{return fail("Friend request already exists.",409)}return json({ok:true},201)}
 if(p==="/api/v1/poll"&&m==="GET"){const poll=await d.prepare("SELECT id,question,options_json FROM polls WHERE active=1 ORDER BY created_at DESC LIMIT 1").first();if(!poll)return json({poll:null});const votes=await d.prepare("SELECT option_index,COUNT(*) count FROM votes WHERE poll_id=? GROUP BY option_index").bind(poll.id).all();return json({poll:{id:poll.id,question:poll.question,options:JSON.parse(poll.options_json),results:votes.results}})}
 if(p==="/api/v1/poll/vote"&&m==="POST"){if(!me)return fail("Sign in required.",401);const b=await body(req),poll=await d.prepare("SELECT id,options_json FROM polls WHERE active=1 LIMIT 1").first();if(!poll)return fail("No active poll.",404);const opts=JSON.parse(poll.options_json);if(!Number.isInteger(b?.optionIndex)||b.optionIndex<0||b.optionIndex>=opts.length)return fail("Invalid option.");try{await d.prepare("INSERT INTO votes(poll_id,player_id,option_index,created_at) VALUES(?,?,?,?)").bind(poll.id,me.id,b.optionIndex,now()).run()}catch{return fail("Already voted.",409)}return json({ok:true})}
 if(p==="/api/v1/challenges"&&m==="GET")return json({challenges:[{id:"daily-visit",title:"Visit a room",reward:25,period:"daily"},{id:"weekly-friends",title:"Make three friends",reward:100,period:"weekly"}]});
 if(p==="/api/v1/store"&&m==="GET")return json({items:[{id:"sticker-star",name:"Star Sticker",price:50},{id:"hat-orange",name:"Orange Cap",price:150}]});
 if(p==="/api/v1/stats"&&m==="GET"){const r=await d.prepare("SELECT COUNT(*) count FROM players").first();return json({registeredPlayers:r.count,onlinePlayers:0,onlineTracking:false})}
 return fail("Route not found.",404);
}
export async function onRequest({request,env}){try{return await handle(request,env)}catch(e){return json({error:"internal_error",message:"Request could not be completed."},500)}}
