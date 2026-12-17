"use strict";
function openLinkedLesson(){
const id=location.hash.slice(1);
if(!id)return;
const target=document.getElementById(id);
if(!target)return;
if(target.tagName==="DETAILS")target.open=true;
let parent=target.parentElement;
while(parent){if(parent.tagName==="DETAILS")parent.open=true;parent=parent.parentElement;}
}
window.addEventListener("hashchange",openLinkedLesson);
openLinkedLesson();
