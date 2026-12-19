import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const pages=["einstieg.html","ki-grundlagen.html","ki-tools.html","ki-alltag.html","ki-chancen.html","einstieg-en.html","ki-grundlagen-en.html","ki-tools-en.html","ki-alltag-en.html","ki-chancen-en.html"];
const browser=await chromium.launch();
try{
for(const width of [320,768,1280]){
const context=await browser.newContext({viewport:{width,height:900}});
const page=await context.newPage();
for(const file of pages){
await page.goto(pathToFileURL(resolve(file)).href,{waitUntil:"load"});
await page.evaluate(()=>document.fonts.ready);
const image=page.locator(".course-illustration img");
await image.scrollIntoViewIfNeeded();
await page.waitForFunction(()=>[...document.querySelectorAll(".course-illustration img")].every(i=>i.complete&&i.naturalWidth>0));

const imageBox=await image.evaluate(el=>{
const r=el.getBoundingClientRect(),parent=el.parentElement.getBoundingClientRect(),style=getComputedStyle(el);
return {width:r.width,height:r.height,ratio:r.width/r.height,naturalRatio:el.naturalWidth/el.naturalHeight,fit:style.objectFit,withinFigure:r.left>=parent.left-1&&r.right<=parent.right+1&&r.top>=parent.top-1&&r.bottom<=parent.bottom+1};
});
assert(imageBox.width<=361&&imageBox.height<=211,file+" compact image dimensions at "+width+": "+JSON.stringify(imageBox));
assert(imageBox.width>100&&imageBox.height>50,file+" image remains legible at "+width);
assert(imageBox.fit==="contain",file+" full-image fit at "+width);
assert(Math.abs(imageBox.ratio-imageBox.naturalRatio)<0.02,file+" original aspect ratio at "+width);
assert(imageBox.withinFigure,file+" image within its container at "+width);
await page.locator("#kapitel-2").evaluate(el=>{el.open=true;});
const diagram=page.locator(".course-diagram");
await diagram.scrollIntoViewIfNeeded();
const layout=await page.evaluate(()=>{
const d=document.querySelector(".course-diagram");
return {pageWidth:document.documentElement.scrollWidth,viewport:innerWidth,diagramWidth:d.scrollWidth,diagramClientWidth:d.clientWidth,description:document.querySelector(".course-illustration img").alt,font:parseFloat(getComputedStyle(d.querySelector("p")).fontSize)};
});
assert(layout.pageWidth<=layout.viewport+1,file+" page overflow at "+width+": "+JSON.stringify(layout));
assert(layout.diagramWidth<=layout.diagramClientWidth+1,file+" graphic overflow at "+width);
assert(layout.description.length>30,file+" informative alt text");
assert(layout.font>=12,file+" readable graphic labels");
console.log(file+" at "+width+"px: image decoded, no overflow, graphic labels readable");
}
await page.goto(pathToFileURL(resolve("spielwiese.html")).href+"?lektion=ki-alltag-5",{waitUntil:"load"});
await page.locator("#exercise-review").waitFor({state:"visible"});
assert(await page.locator("#exercise-review-name").innerText()==="Neue Angaben gezielt einarbeiten");
await page.locator("#exercise-criterion-0").check();
await page.locator("#exercise-review-status").getByText(/1 von 3/).waitFor();
await page.locator("#practice-input").fill("Ein neuer Arbeitsauftrag");
assert(!(await page.locator("#exercise-criterion-0").isChecked()),"Editing resets self-review");
await page.locator("#exercise-criterion-0").check();
await page.locator("#exercise-criterion-1").check();
await page.locator("#exercise-criterion-2").check();
assert((await page.locator("#exercise-review-status").innerText()).includes("keine unabhängige Bestätigung"));
await page.locator("#clear-prompt").click();
assert(!(await page.locator("#exercise-criterion-0").isChecked()),"Clear resets self-review");
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Self-review fits viewport "+width);
console.log("Exercise self-review at "+width+"px: visible, interactive and no overflow");
await page.locator("#result-comparison").waitFor({state:"visible"});
await page.locator("#comparison-first").fill("Hallo Ben");
await page.locator("#comparison-second").fill("Hallo Ben am Samstag");
await page.locator("#compare-results").click();
assert((await page.locator("#comparison-status").innerText()).includes("2 Wörter mehr"));
await page.locator("#exercise-criterion-0").check();
await page.locator("#comparison-second").fill("Hallo Ben am Samstag um 15 Uhr");
assert(!(await page.locator("#exercise-criterion-0").isChecked()),"Draft edit resets exercise self-review");
await page.locator("#comparison-reason").fill("Die zweite Fassung enthält die Uhrzeit aus dem Auftrag.");
await page.locator("#compare-results").click();
assert((await page.locator("#comparison-status").innerText()).includes("Begründung ist erfasst"));
await page.locator("#result-comparison").scrollIntoViewIfNeeded();
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Result comparison fits viewport "+width);
await page.locator("#clear-prompt").click();
assert.equal(await page.locator("#comparison-first").inputValue(),"");
assert.equal(await page.locator("#comparison-second").inputValue(),"");
assert.equal(await page.locator("#comparison-reason").inputValue(),"");
await page.locator("#comparison-first").fill("Wird beim Neuladen verworfen");
await page.reload();
assert.equal(await page.locator("#comparison-first").inputValue(),"");
console.log("Result comparison at "+width+"px: counts, reflection, self-review reset, clear, reload and no overflow");

await context.close();
}
}finally{await browser.close();}

