import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import assert from "node:assert/strict";
const root=resolve(".");
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".ttf":"font/ttf",".png":"image/png",".svg":"image/svg+xml",".jpg":"image/jpeg"};
const server=createServer(async(req,res)=>{
try{
const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
const file=resolve(root,"."+pathname);
if(!file.startsWith(root+sep)){res.writeHead(403);res.end();return;}
const bytes=await readFile(file);res.writeHead(200,{"Content-Type":mime[extname(file)]||"application/octet-stream"});res.end(bytes);
}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port+"/";
const browser=await chromium.launch({args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const pages=(await readdir(".")).filter(f=>f.endsWith(".html"));
function contrast(a,b){
const luminance=value=>{
const channels=value.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
return channels.reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
};
const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
try{
for(const width of [320,1280]){
const context=await browser.newContext({viewport:{width,height:900}});
const page=await context.newPage();const removedAssets=[];
page.on("request",r=>{if(/assets\/theme(?:-init)?\.(?:css|js)/.test(r.url()))removedAssets.push(r.url());});
for(const file of pages){
await page.goto(base+file+"?design=warm",{waitUntil:"load"});
await page.evaluate(()=>document.fonts.ready);
const state=await page.evaluate(()=>{
const body=getComputedStyle(document.body),button=document.querySelector(".mainbutton"),style=button?getComputedStyle(button):null;
return {theme:document.documentElement.dataset.theme,font:body.fontFamily,loaded:[...document.fonts].some(f=>f.family.replace(/"/g,"")==="Josefin Sans"&&f.status==="loaded"),bg:body.backgroundColor,fg:body.color,width:document.documentElement.scrollWidth,viewport:innerWidth,button:style?{fg:style.color,bg:style.backgroundColor}:null};
});
const fixedBefore=await page.locator("body").evaluate(el=>{const s=getComputedStyle(el,"::before");return {position:s.position,image:s.backgroundImage,pointer:s.pointerEvents,top:s.top,bottom:s.bottom};});
assert.equal(fixedBefore.position,"fixed",file+" viewport-fixed map");
const headerAlpha=await page.locator("header").evaluate(el=>getComputedStyle(el).backgroundColor);
const isHome=file==="index.html"||file==="index-en.html";
assert(headerAlpha.includes(isHome?"0.94":"0.16"),file+" intended header transparency");
assert.equal(fixedBefore.pointer,"none",file+" background does not intercept inputs");
assert(fixedBefore.image.includes("world-network-soft.webp"),file+" shared world map");
const scrollY=await page.evaluate(()=>{window.scrollTo({top:500,behavior:"instant"});return window.scrollY;});
const fixedAfter=await page.locator("body").evaluate(el=>{const s=getComputedStyle(el,"::before");return {position:s.position,image:s.backgroundImage,pointer:s.pointerEvents,top:s.top,bottom:s.bottom};});
assert.deepEqual(fixedAfter,fixedBefore,file+" background remains fixed after scrolling");
if(await page.evaluate(()=>document.documentElement.scrollHeight>innerHeight+100))assert(scrollY>0,file+" page actually scrolled");
await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
if(await page.locator("body.learning-map").count()){
assert.equal(await page.locator("body.main-map").count(),1,file+" shared approved design");
assert.equal(await page.locator('link[href^="assets/course-map.css"]').count(),1,file+" shared learning component styles");
}
assert.equal(state.theme,"original",file+" original palette even with old warm URL");
assert.equal(await page.locator(".theme-bar,[data-design]").count(),0,file+" colour switch removed");
assert(state.font.includes("Josefin Sans")&&state.loaded,file+" local font retained");
assert(state.width<=state.viewport+1,file+" layout overflow at "+width);
assert(contrast(state.fg,state.bg)>=4.5,file+" text contrast");
if(state.button){assert(contrast(state.button.fg,state.button.bg)>=4.5,file+" button contrast");assert.equal(state.button.bg,isHome?"rgb(208, 178, 116)":"rgb(198, 255, 0)",file+" primary button palette");}
assert((isHome?["rgb(16, 63, 70)"]:["rgb(8, 10, 18)","rgb(5, 11, 24)"]).includes(state.bg),file+" intended background");
if(isHome){
const panel=await page.locator(".portal-offer").evaluate(el=>({bg:getComputedStyle(el).backgroundColor,fg:getComputedStyle(el).color}));
assert.equal(panel.bg,"rgb(255, 255, 255)",file+" white reading surface");
assert(contrast(panel.fg,panel.bg)>=4.5,file+" petrol text on white");
}
if(file==="index.html"||file==="index-en.html"){
assert.equal(await page.locator("#earth-stage").count(),0,"Main page world map replaces globe");
assert((await page.locator("body").evaluate(el=>getComputedStyle(el,"::before").backgroundImage)).includes("world-network-soft.webp"),"World map background");
}
if(file==="plattform.html"||file==="plattform-en.html"||file==="login.html"||file==="login-en.html"){
assert.equal(await page.locator("#earth-stage").count(),0,"Approved world map replaces globe");
assert.equal(await page.locator("body.main-map").count(),1,"Shared map palette");
}

console.log(file+" at "+width+"px: original palette, font and layout passed");
}
assert.equal(removedAssets.length,0,"Removed theme assets are not requested");
await context.close();
}
const context=await browser.newContext({reducedMotion:"reduce"});
const page=await context.newPage();
await page.goto(base+"bibliothek.html");
await page.locator("#prompt-results a").first().click();
await page.waitForURL(/spielwiese\.html/);
assert(new URL(page.url()).searchParams.get("vorlage"),"Template transfer retained");
await page.goto(base+"index.html#spielwiese");await page.waitForURL(/spielwiese\.html/);
assert.equal(await page.locator("html").getAttribute("data-theme"),"original","Legacy navigation retained");
await context.close();
console.log("Passed: original palette restored, warm controls removed, content and 3D Earth retained.");
}finally{
await browser.close();
await new Promise(r=>server.close(r));
}
