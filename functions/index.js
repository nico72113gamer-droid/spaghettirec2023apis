const json=(data)=>new Response(JSON.stringify(data),{status:200,headers:{"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","access-control-allow-methods":"GET, OPTIONS","access-control-allow-headers":"content-type, authorization","cache-control":"no-store"}});
function serviceMap(origin) {
  const base=origin+"/";
  const api=origin+"/api/";
  return {
    RecNetStatus:"",
    Auth:base, API:api, WWW:base, Notifications:base, Images:base, CDN:base,
    Commerce:base, Matchmaking:base, Storage:base, Chat:base, Leaderboard:base,
    Accounts:api, Link:base, RoomComments:base, Clubs:base, Rooms:base,
    PlatformNotifications:base, Moderation:base, DataCollection:base,
    BugReporting:base, Discovery:base, PlayerSettings:base, Studio:base,
    GameLogs:base, Strings:base, Econ:base, StringsCDN:base
  };
}
// Keep the API Lab homepage for normal browser navigation, but answer
// non-HTML root requests as the legacy name-server discovery request.
export async function onRequest({request,next}) {
  const url=new URL(request.url);
  if(url.pathname!=="/" || request.method!=="GET") return next();
  const accept=request.headers.get("accept")||"";
  if(accept.includes("text/html")) return next();
  return json(serviceMap(url.origin));
}
