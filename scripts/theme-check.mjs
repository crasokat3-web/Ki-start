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
const page=await context.newPage();const externalFonts=[];
page.on("request",r=>{if(/fonts\.(googleapis|gstatic)\.com/.test(r.url()))externalFonts.push(r.url());});
for(const file of pages){
await page.goto(base+file,{waitUntil:"load"});
await page.evaluate(()=>document.fonts.ready);
for(const design of ["warm","original"]){
await page.locator('[data-design="'+design+'"]').click();
const state=await page.evaluate(()=>{
const body=getComputedStyle(document.body),button=document.querySelector(".mainbutton"),buttonStyle=button?getComputedStyle(button):null;
return {theme:document.documentElement.dataset.theme,font:body.fontFamily,loaded:[...document.fonts].some(f=>f.family.replace(/"/g,"")==="Josefin Sans"&&f.status==="loaded"),bg:body.backgroundColor,fg:body.color,width:document.documentElement.scrollWidth,viewport:innerWidth,button:buttonStyle?{fg:buttonStyle.color,bg:buttonStyle.backgroundColor}:null};
});

if(file==="index.html"){
await page.waitForFunction(()=>document.getElementById("earth-stage").dataset.engine!=="loading");
assert.equal(await page.locator("#earth-stage").getAttribute("data-engine"),"webgl","True WebGL globe is rendered");
const box=await page.locator("#earth-stage canvas").boundingBox();
assert(box.width<=261&&box.height<=261,"3D globe remains compact");
const before=await page.locator("#earth-stage").getAttribute("data-motion");
await page.locator("#earth-pause").click();
assert.notEqual(await page.locator("#earth-stage").getAttribute("data-motion"),before,"Rotation can be paused or resumed");
await page.locator("#earth-reset").click();
}
assert.equal(state.theme,design,file+" selected design");
assert(state.font.includes("Josefin Sans")&&state.loaded,file+" self-hosted Josefin Sans is loaded");
assert(state.width<=state.viewport+1,file+" layout overflow at "+width+" in "+design+": "+JSON.stringify(state));
assert(contrast(state.fg,state.bg)>=4.5,file+" body contrast");
if(state.button)assert(contrast(state.button.fg,state.button.bg)>=4.5,file+" primary button contrast");
if(design==="warm")assert.equal(state.bg,"rgb(245, 238, 228)",file+" warm background");
else assert.notEqual(state.bg,"rgb(245, 238, 228)",file+" original colours restored");
}
console.log(file+" at "+width+"px: both themes, local font, layout and key text contrasts passed");
}
assert.equal(externalFonts.length,0,"No external font service requests");
await context.close();
}

const motionContext=await browser.newContext({reducedMotion:"reduce"});
const motionPage=await motionContext.newPage();
await motionPage.goto(base+"index.html");
await motionPage.waitForFunction(()=>document.getElementById("earth-stage").dataset.engine!=="loading");
assert.equal(await motionPage.locator("#earth-stage").getAttribute("data-motion"),"paused","Reduced-motion preference respected by 3D globe");
await motionContext.close();
const context=await browser.newContext();
const page=await context.newPage();
await page.goto(base+"index.html?design=original");
await page.locator('header .site-nav a[href*="lernpfad.html"]').click();
await page.waitForURL(/lernpfad\.html/);
assert.equal(new URL(page.url()).searchParams.get("design"),"original");
assert.equal(await page.locator("html").getAttribute("data-theme"),"original");
await page.goto(base+"bibliothek.html?design=original");
const target=page.locator("#prompt-results a").first();
await target.waitFor();
assert.equal(new URL(await target.getAttribute("href")).searchParams.get("design"),"original");
await target.click();await page.waitForURL(/spielwiese\.html/);
assert(new URL(page.url()).searchParams.get("vorlage"),"Template ID survives theme navigation");
await page.locator("#practice-input").fill("Mein eigener Prompt bleibt erhalten.");
await page.locator('[data-design="warm"]').click();
assert.equal(await page.locator("#practice-input").inputValue(),"Mein eigener Prompt bleibt erhalten.");
assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0,"No browser storage used for the theme");
await page.goto(base+"index.html?design=original#spielwiese");await page.waitForURL(/spielwiese\.html/);
assert.equal(new URL(page.url()).searchParams.get("design"),"original","Legacy anchor redirect preserves design");
await context.close();
console.log("Passed: original palette backup, theme navigation, dynamic links, prompt preservation and legacy redirects.");
}finally{
await browser.close();
await new Promise(r=>server.close(r));
}
