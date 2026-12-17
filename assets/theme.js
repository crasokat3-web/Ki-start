(function(){
"use strict";
const root=document.documentElement;
const bar=document.querySelector(".theme-bar");
if(!bar)return;
const buttons=bar.querySelectorAll("[data-design]");
function rewriteLink(link){
const raw=link.getAttribute("href");
if(!raw||raw.startsWith("#"))return;
let url;try{url=new URL(raw,location.href);}catch{return;}
if(url.origin!==location.origin||!url.pathname.endsWith(".html"))return;
url.searchParams.set("design",root.dataset.theme);
link.setAttribute("href",url.href);
}
function refresh(){
buttons.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.design===root.dataset.theme)));
document.querySelectorAll("a[href]").forEach(rewriteLink);
}
function changeTheme(design){
root.classList.add("theme-changing");
root.dataset.theme=design==="original"?"original":"warm";
const url=new URL(location.href);url.searchParams.set("design",root.dataset.theme);
history.replaceState(null,"",url.href);
refresh();
void root.offsetWidth;
root.classList.remove("theme-changing");
}
buttons.forEach(button=>button.addEventListener("click",()=>changeTheme(button.dataset.design)));
document.addEventListener("click",event=>{const link=event.target.closest?.("a[href]");if(link)rewriteLink(link);},true);
new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes){if(node.nodeType!==1)continue;if(node.matches("a[href]"))rewriteLink(node);node.querySelectorAll("a[href]").forEach(rewriteLink);}}).observe(document.body,{childList:true,subtree:true});
window.addEventListener("popstate",()=>{const design=new URLSearchParams(location.search).get("design");root.dataset.theme=design==="original"?"original":"warm";refresh();});
refresh();bar.hidden=false;
})();
