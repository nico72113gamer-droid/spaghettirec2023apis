const json=(data)=>new Response(JSON.stringify(data),{status:200,headers:{"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","access-control-allow-methods":"GET, OPTIONS","access-control-allow-headers":"content-type, authorization","cache-control":"no-store"}});
export async function onRequestOptions(){return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET, OPTIONS","access-control-allow-headers":"content-type, authorization"}})}
export async function onRequestGet({request}) {
  const origin=new URL(request.url).origin;
  // RecNet service discovery: every service is hosted by this Pages deployment.
  // Individual service paths are routed by the existing Pages Functions.
  const base=origin+"/";
  const api=origin+"/api/";
  return json({
    RecNetStatus:"",
    Auth:base,
    API:api,
    WWW:base,
    Notifications:base,
    Images:base,
    CDN:base,
    Commerce:base,
    Matchmaking:base,
    Storage:base,
    Chat:base,
    Leaderboard:base,
    Accounts:api,
    Link:base,
    RoomComments:base,
    Clubs:base,
    Rooms:base,
    PlatformNotifications:base,
    Moderation:base,
    DataCollection:base,
    BugReporting:base,
    Discovery:base,
    PlayerSettings:base,
    Studio:base,
    GameLogs:base,
    Strings:base,
    Econ:base,
    StringsCDN:base
  });
}
