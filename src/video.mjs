// Only construct player addresses from recognized YouTube hosts and video IDs.
// A pasted URL is never inserted as arbitrary iframe markup.
const youtube = new Set(["youtube.com","www.youtube.com","m.youtube.com","music.youtube.com"]);
const privacy = new Set(["youtube-nocookie.com","www.youtube-nocookie.com"]);
function seconds(input) {
  if (!input) return 0;
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/i.exec(input);
  if (!match) return 0;
  const value = +(match[1]||0)*3600 + +(match[2]||0)*60 + +(match[3]||0);
  return Number.isSafeInteger(value) ? value : 0;
}
export function parseYouTube(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  let url;
  try {
    const input=value.trim();
    url=new URL(input.includes("://")?input:"https://"+input);
  } catch {return null}
  if (!["https:","http:"].includes(url.protocol) || url.port || url.username || url.password) return null;
  const host=url.hostname;
  const parts=url.pathname.replace(/^\//,"").replace(/\/$/,"").split("/");
  let id;
  if ((host==="youtu.be"||host==="www.youtu.be") && parts.length===1) id=parts[0];
  if (youtube.has(host)) {
    if (parts.length===1 && parts[0]==="watch") id=url.searchParams.get("v");
    if (parts.length===2 && ["shorts","embed","live"].includes(parts[0])) id=parts[1];
  }
  if (privacy.has(host) && parts.length===2 && parts[0]==="embed") id=parts[1];
  if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return null;
  const start=seconds(url.searchParams.get("start")||url.searchParams.get("t")||new URLSearchParams(url.hash.slice(1)).get("t"));
  const player=new URL("https://www.youtube-nocookie.com/embed/"+id);
  player.searchParams.set("autoplay","1");
  player.searchParams.set("playsinline","1");
  if (start) player.searchParams.set("start",String(start));
  return {id,embed:player.href,watch:"https://www.youtube.com/watch?v="+id+(start?"&t="+start+"s":"")};
}
export function findVideo(config,slug) {
  const entry=config?.[slug];
  return parseYouTube(entry?.youtubeUrl) || parseExternal(typeof entry==="string"?entry:entry?.videoUrl);
}
export async function fetchVideo(path,slug) {
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),4500);
  try {
    const response=await fetch(path,{cache:"no-store",signal:controller.signal});
    if (!response.ok) return null;
    return findVideo(await response.json(),slug);
  } catch {return null}
  finally {clearTimeout(timeout)}
}

// A second field is optional. The original youtubeUrl setting takes precedence.
export function parseExternal(value){
  if(typeof value!=="string")return null;
  const yt=parseYouTube(value);
  if(yt)return yt;
  let url;
  try{url=new URL(value)}catch{return null}
  if(url.protocol!=="https:"||url.port||url.username||url.password)return null;
  const vimeo=["vimeo.com","www.vimeo.com","player.vimeo.com"].includes(url.hostname);
  const id=url.pathname.match(/^\/(?:video\/)?(\d{1,15})\/?$/)?.[1];
  if(vimeo&&id)return {provider:"Vimeo",embed:"https://player.vimeo.com/video/"+id+"?autoplay=1&dnt=1",watch:"https://vimeo.com/"+id};
  if(/\.mp4$/i.test(url.pathname))return {provider:"MP4",mp4:url.href,watch:url.href};
  return null;
}
