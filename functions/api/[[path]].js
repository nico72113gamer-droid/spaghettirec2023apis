const routes=[
{method:"GET",path:"/api/v1/status",name:"Service status",category:"System",status:"implemented"},
{method:"GET",path:"/api/v1/catalog",name:"API catalog",category:"System",status:"implemented"},
...[
["POST","/api/v1/auth/login","Sign in","Authentication"],["POST","/api/v1/auth/register","Register","Authentication"],["POST","/api/v1/auth/refresh","Refresh session","Authentication"],["POST","/api/v1/auth/logout","Logout","Authentication"],
["GET","/api/v1/players/{playerId}","Get player","Players"],["PATCH","/api/v1/players/{playerId}","Update player","Players"],["GET","/api/v1/players/{playerId}/inventory","Inventory","Players"],
["GET","/api/v1/rooms","List rooms","Rooms"],["GET","/api/v1/rooms/{roomId}","Get room","Rooms"],["POST","/api/v1/rooms","Create room","Rooms"],["PATCH","/api/v1/rooms/{roomId}","Update room","Rooms"],
["GET","/api/v1/players/{playerId}/friends","Friends","Social"],["POST","/api/v1/friends/requests","Friend request","Social"],["GET","/api/v1/players/{playerId}/notifications","Notifications","Social"],
["GET","/api/v1/economy/balance","Balance","Economy"],["GET","/api/v1/economy/catalog","Store catalog","Economy"],["POST","/api/v1/economy/purchases","Purchase","Economy"],
["POST","/api/v1/matchmaking/search","Find session","Matchmaking"],["GET","/api/v1/matchmaking/sessions/{sessionId}","Get session","Matchmaking"],
["GET","/api/v1/assets/{assetId}","Get asset","Assets & Content"],["GET","/api/v1/content","List content","Assets & Content"],["POST","/api/v1/assets","Upload asset","Assets & Content"]
].map(([method,path,name,category])=>({method,path,name,category,status:"planned"}))];
const reply=(body,status=200)=>new Response(JSON.stringify(body,null,2),{status,headers:{"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","cache-control":"no-store"}});
export async function onRequest({request}){const u=new URL(request.url);if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET, POST, PATCH, OPTIONS","access-control-allow-headers":"content-type, authorization"}});if(u.pathname==="/api/v1/status"&&request.method==="GET")return reply({name:"Spaghetti Rec API",status:"online",version:"0.1.0",mode:"early-development",timestamp:new Date().toISOString()});if(u.pathname==="/api/v1/catalog"&&request.method==="GET")return reply({name:"Spaghetti Rec API",version:"0.1.0",note:"Other routes are documentation only.",routes});return reply({error:"not_implemented",message:"This documented route has not been implemented.",path:u.pathname,method:request.method},501);}
