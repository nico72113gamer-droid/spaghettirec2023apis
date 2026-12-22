const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","access-control-allow-methods":"GET, OPTIONS","access-control-allow-headers":"content-type, authorization","cache-control":"no-store"}});
export async function onRequest({request,next,env}) {
 const u=new URL(request.url);
 if(u.pathname==="/2"||u.pathname==="/2/") return json(serviceMap(u.origin,env));
 if(u.pathname!=="/"||request.method!=="GET") return next();
 const accept=request.headers.get("accept")||"";
 if(accept.includes("text/html")) return next();
 return json(serviceMap(u.origin,env));
}
function serviceMap(origin,env) {
 const main=(env.MAIN_SERVER||"https://spaghrec2023.nico72113gamer.workers.dev").replace(/\/$/,"");
 const local=origin.replace(/\/$/,"");
 return {RecNetStatus:"",Auth:local+"/connect/",API:local+"/api/",WWW:main+"/",Notifications:main+"/",Images:main+"/",CDN:main+"/",Commerce:main+"/",Matchmaking:main+"/",Storage:main+"/",Chat:main+"/",Leaderboard:main+"/",Accounts:local+"/api/accounts/",Link:main+"/",RoomComments:main+"/",Clubs:main+"/",Rooms:main+"/",PlatformNotifications:main+"/",Moderation:main+"/",DataCollection:main+"/",BugReporting:main+"/",Discovery:main+"/",PlayerSettings:main+"/",Studio:main+"/",GameLogs:main+"/",Strings:main+"/",Econ:main+"/",StringsCDN:main+"/"};
}
