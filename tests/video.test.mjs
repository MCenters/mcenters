import {test} from "node:test";
import assert from "node:assert/strict";
import {parseYouTube, findVideo, fetchVideo} from "../src/video.mjs";

const id = "aC3_d-59123";
const short = "https://youtu.be/"+id;
const watch = "https://www.youtube.com/watch?v="+id;
const config = {"red-panda":{youtubeUrl:short}};
const expected = {id,watch,embed:"https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&playsinline=1"};

test("Recognizes YouTube shares and only forwards the video ID",()=>{
 for (const url of [watch,short+"?si=example"," youtu.be/"+id+"  ","youtube.com/shorts/"+id,
  "https://m.youtube.com/watch?list=test&v="+id,"https://youtube.com/embed/"+id+"?controls=0",
  "https://music.youtube.com/watch?v="+id,"https://www.youtube-nocookie.com/embed/"+id,
  "https://youtube.com/live/"+id+"/","http://youtu.be/"+id]){
  assert.deepEqual(parseYouTube(url),expected,url);
 }
});
test("Converts share timestamps to seconds",()=>{
 for (const [url,time] of [[watch+"&t=1m25s",85],[short+"?t=90",90],[short+"#t=1h2m3s",3723],
 [short+"?start=46",46],[short+"?t=2m",120]]){
  const result=parseYouTube(url);
  assert.equal(new URL(result.embed).searchParams.get("start"),String(time));
  assert.equal(result.watch,watch+"&t="+time+"s");
 }
 assert.deepEqual(parseYouTube(short+"?start=hello"),expected);
});
test("Missing, broken and unrecognized links leave local playback available",()=>{
 for (const value of [undefined, null, 2, [], {}, "", "   ", "nonsense", "https://youtube.com/watch",
  "https://youtube.com/playlist?list="+id, "https://youtu.be/short","https://youtu.be/"+id+"x",
  "https://youtube.com.evil.invalid/watch?v="+id, "https://youtu.be@other.invalid/"+id,
  "https://www.youtube.com:1024/watch?v="+id, "https://www.youtube.com/watch?v=123%3Cscript%3E",
  "https://youtu.be/"+id+"/fake", "https://example.org/"+id,"javascript:alert(1)","ftp://youtu.be/"+id]){
  assert.equal(parseYouTube(value),null,String(value));
 }
});
test("Looks up each release independently",()=>{
 assert.deepEqual(findVideo(config,"red-panda"),expected);
 assert.equal(findVideo(config,"other"),null);
 assert.equal(findVideo({"red-panda":{youtubeUrl:""}},"red-panda"),null);
 assert.equal(findVideo(null,"red-panda"),null);
});
test("Reloads configuration from the relative project path without a rebuild",async t=>{
 let reply=config;
 const path="../../videos.json";
 const mock=t.mock.method(globalThis,"fetch",async ()=>Response.json(reply));
 assert.deepEqual(await fetchVideo(path,"red-panda"),expected);
 assert.equal(mock.mock.calls[0].arguments[0],path);
 assert.equal(mock.mock.calls[0].arguments[1].cache,"no-store");
 reply={};
 assert.equal(await fetchVideo(path,"red-panda"),null);
 assert.equal(mock.mock.calls.length,2);
});
test("Handles a missing file, invalid JSON and network errors",async t=>{
 const mock=t.mock.method(globalThis,"fetch",async ()=>new Response("",{status:404}));
 for(const response of [async ()=>new Response("",{status:404}),async()=>new Response("{"),async()=>{throw Error("offline")}]){
  mock.mock.mockImplementation(response);
  assert.equal(await fetchVideo("../../videos.json","red-panda"),null);
 }
});
test("Extra players use allowlisted frames or a video element",()=>{
 const pick=videoUrl=>findVideo({'red-panda':{videoUrl}},'red-panda');
 assert.equal(pick('https://vimeo.com/123456789').embed,'https://player.vimeo.com/video/123456789?autoplay=1&dnt=1');
 assert.equal(pick('https://player.vimeo.com/video/123456789').provider,'Vimeo');
 assert.equal(pick('https://media.example.org/demo.mp4?a=1').mp4,'https://media.example.org/demo.mp4?a=1');
 for(const bad of ['javascript:alert(1)','https://vimeo.com.example.org/123','http://example.org/demo.mp4','https://vimeo.com/user/path','https://other.site/embed/123','https://a:b@cdn.example.org/t.mp4'])assert.equal(pick(bad),null);
 assert.deepEqual(findVideo({a:{youtubeUrl:short,videoUrl:'https://vimeo.com/222'}},'a'),expected);
});
