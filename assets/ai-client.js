
(function(){
const uiText = window.KI_START_PLAYGROUND?.text || (value => value);

"use strict";
const input=document.getElementById("practice-input");
const send=document.getElementById("ask-ai");
const cancel=document.getElementById("cancel-ai");
const output=document.getElementById("ai-answer");
const status=document.getElementById("ai-status");
const consent=document.getElementById("ai-transfer");
const endpoint=window.KI_START_AI && window.KI_START_AI.endpoint;
let active=null,sequence=0;
if(!endpoint){status.textContent=uiText("Echte KI noch nicht freigeschaltet: Der geschützte Server-Zugang wird eingerichtet. Den lokalen Prompt-Check kannst du bereits nutzen.");send.disabled=true;return;}
let url;
try{url=new URL(endpoint,location.href);if(url.protocol!=="https:")throw Error("HTTPS required");}
catch{status.textContent=uiText("Die KI-Verbindung ist nicht korrekt eingerichtet.");send.disabled=true;return;}
status.textContent=uiText("KI-Anbindung eingerichtet. Jede Anfrage wird einzeln und ohne bisherigen Gesprächsverlauf gesendet.");
function setBusy(busy){send.disabled=busy;cancel.hidden=!busy;output.setAttribute("aria-busy",String(busy));}
// Enable sending only after a valid endpoint was configured above.
setBusy(false);
function stop(){sequence++;if(active)active.abort();active=null;setBusy(false);}
cancel.addEventListener("click",()=>{stop();status.textContent=uiText("Anfrage abgebrochen. Eine bereits am Server gestartete Verarbeitung kann trotzdem Kosten auslösen.");});
document.getElementById("clear-prompt").addEventListener("click",()=>{stop();output.textContent=uiText("Hier erscheint deine nächste KI-Antwort.");status.textContent=uiText("Eingabe und Ergebnis geleert.");consent.checked=false;});
send.addEventListener("click",async()=>{
if(active)return;
const prompt=input.value.trim();
if(!prompt){status.textContent=uiText("Gib zuerst deinen Prompt ein.");input.focus();return;}
if(prompt.length>6000){status.textContent=uiText("Bitte kürze deinen Prompt auf höchstens 6000 Zeichen.");return;}
if(!consent.checked){status.textContent=uiText("Bestätige vor dem Senden den Hinweis zur Datenübertragung.");consent.focus();return;}
const controller=new AbortController();active=controller;const request=++sequence;
setBusy(true);status.textContent=uiText("Die KI bearbeitet deinen Prompt …");output.textContent="";
const timer=setTimeout(()=>controller.abort(),55000);
try{
const response=await fetch(url.href,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt}),signal:controller.signal,credentials:"omit",cache:"no-store"});
const isJson=(response.headers.get("content-type")||"").includes("application/json");
if(!isJson)throw Error(uiText("Der KI-Server antwortet noch nicht korrekt. Bitte später erneut versuchen."));
const data=await response.json();
if(!response.ok){const messages={400:uiText("Der Prompt ist ungültig. Bitte prüfe deine Eingabe."),403:uiText("Diese Website ist am KI-Server noch nicht freigegeben."),413:uiText("Der Prompt ist zu lang."),429:uiText("Das Anfragelimit ist erreicht. Bitte später erneut versuchen."),503:uiText("Der KI-Zugang ist noch nicht verfügbar.")};throw Error(messages[response.status]||uiText("Die KI-Anfrage ist fehlgeschlagen. Bitte später erneut versuchen."));}
if(typeof data.answer!=="string"||!data.answer.trim())throw Error(uiText("Die KI hat keinen lesbaren Text geliefert. Bitte formuliere die Anfrage neu."));
if(request!==sequence)return;
output.textContent=data.answer;
status.textContent=data.incomplete?uiText("Die Antwort wurde wegen des Ausgabelimits gekürzt. Bitte stelle eine engere Frage."):uiText("KI-Antwort erhalten. Prüfe wichtige Angaben vor der Verwendung.");
}catch(error){
if(request!==sequence)return;
status.textContent=error.name==="AbortError"?uiText("Die Anfrage hat zu lange gedauert. Bitte später erneut versuchen."):(error instanceof TypeError?uiText("Keine Verbindung zum KI-Server. Bitte später erneut versuchen."):error.message);
output.textContent=uiText("Es wurde keine neue KI-Antwort empfangen.");
}finally{clearTimeout(timer);if(request===sequence){active=null;setBusy(false);}}
});
})();
