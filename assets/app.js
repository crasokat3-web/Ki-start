
"use strict";
const playgroundText = window.KI_START_PLAYGROUND?.text || (value => value);
const $=id=>document.getElementById(id);
const templates=window.KI_START_TEMPLATES||[];
const categories=[...new Set(templates.map(t=>t.category))].sort((a,b)=>a.localeCompare(b,window.KI_START_PLAYGROUND?.english?"en":"de"));
function addCategories(select){for(const category of categories){const option=document.createElement("option");option.value=category;option.textContent=category;select.append(option);}}
function templateUrl(t){return "spielwiese.html?vorlage="+encodeURIComponent(t.id);}
function filterTemplates(query,category){const words=query.toLocaleLowerCase(window.KI_START_PLAYGROUND?.english?"en":"de").trim().split(/\s+/).filter(Boolean);return templates.filter(t=>(!category||t.category===category)&&words.every(w=>(t.title+" "+t.category+" "+t.prompt).toLocaleLowerCase(window.KI_START_PLAYGROUND?.english?"en":"de").includes(w)));}
if($("prompt-results")){
addCategories($("prompt-category"));let page=0;const pageSize=12;
function renderTemplates(){
const matches=filterTemplates($("prompt-search").value,$("prompt-category").value);
const pages=Math.max(1,Math.ceil(matches.length/pageSize));page=Math.min(page,pages-1);
$("prompt-results").replaceChildren();
$("prompt-count").textContent=matches.length+playgroundText(" von ")+templates.length+playgroundText(" Vorlagen · Seite ")+(page+1)+playgroundText(" von ")+pages;
for(const t of matches.slice(page*pageSize,(page+1)*pageSize)){
const card=document.createElement("article");card.className="prompt-card";
const label=document.createElement("small");label.textContent=t.category;
const heading=document.createElement("h2");heading.textContent=t.title;
const p=document.createElement("p");p.textContent=t.prompt;
const use=document.createElement("a");use.className="action";use.href=templateUrl(t);use.textContent=playgroundText("In der Spielwiese öffnen →");
const copy=document.createElement("button");copy.type="button";copy.className="action";copy.textContent=playgroundText("Vorlage kopieren");
copy.addEventListener("click",async()=>{try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(t.prompt);$("copy-status").textContent="„"+t.title+playgroundText("“ kopiert.");}catch{$("copy-status").textContent=playgroundText("Kopieren ist hier nicht verfügbar. Markiere den Vorlagentext und kopiere ihn manuell.");}});
card.append(label,heading,p,use,copy);$("prompt-results").append(card);
}
if(!matches.length){const p=document.createElement("p");p.textContent=playgroundText("Keine passende Vorlage. Probiere einen anderen Suchbegriff oder alle Kategorien.");$("prompt-results").append(p);}
$("previous-page").disabled=page===0;$("next-page").disabled=page>=pages-1;
}
$("prompt-search").addEventListener("input",()=>{page=0;renderTemplates();});
$("prompt-category").addEventListener("change",()=>{page=0;renderTemplates();});
$("previous-page").addEventListener("click",()=>{page--;renderTemplates();$("prompt-count").scrollIntoView({block:"center"});});
$("next-page").addEventListener("click",()=>{page++;renderTemplates();$("prompt-count").scrollIntoView({block:"center"});});
renderTemplates();
}
function analysePrompt(value){
if(window.KI_START_PLAYGROUND?.english)return window.KI_START_PLAYGROUND.analyse(value);
const quote=text=>"„"+text.slice(0,160)+(text.length>160?"…":"")+"“";
const profiles=[
{pattern:/\b(e-?mail|brief|anschreiben|absage|kündigung)\b/i,name:"Nachricht",question:"An wen geht die Nachricht, was soll sie bewirken und welche Fakten müssen hinein?",format:"Gib einen Betreff und einen kurzen Nachrichtentext aus.",quality:"Erfinde keine Namen, Termine oder Gründe; kennzeichne fehlende Angaben.",context:/\ban\s+\S+|empfänger|kund|kolleg|chef|vermieter/i},
{pattern:/\b(vergleich\w*|kauf\w*|produkt\w*|angebot\w*)\b/i,name:"Vergleich oder Angebot",question:"Welche Optionen, welches Budget und welche Entscheidungskriterien sind relevant?",format:"Nutze eine Tabelle mit Kriterien, Vor- und Nachteilen sowie offenen Fragen.",quality:"Trenne belegte Eigenschaften von Annahmen und erfinde keine Preise.",context:/budget|euro|€|kriterien|preis|zwischen/i},
{pattern:/\b(lern\w*|erklär\w*|übungs\w*|mathe\w*|prozent\w*)\b/i,name:"Lernen und Erklären",question:"Welches Vorwissen ist vorhanden und was soll nach der Erklärung verstanden werden?",format:"Erkläre schrittweise mit einem Beispiel und einer kurzen Kontrollfrage.",quality:"Passe die Begriffe an das Vorwissen an und erkläre neue Fachwörter.",context:/anfänger|fortgeschritten|vorwissen|klasse|schüler|kinder|einsteiger/i},
{pattern:/\b(code|programm\w*|skript\w*|python|javascript|html|powershell|fehler\w*)\b/i,name:"Technische Aufgabe",question:"Welche Sprache, Umgebung, Eingaben und erwarteten Ausgaben gehören zur Aufgabe?",format:"Zeige den Code und erkläre kurz, wie ich ihn ausführe und prüfe.",quality:"Nenne Annahmen und berücksichtige Fehlerfälle; verwende keine echten Zugangsdaten.",context:/python|javascript|powershell|html|version|windows|linux/i},
{pattern:/\b(plan\w*|woche\w*|reise\w*|training\w*|urlaub\w*)\b/i,name:"Planung",question:"Welches Ziel, welcher Zeitraum und welche Zeit- oder Budgetgrenzen gelten?",format:"Strukturiere den Plan nach Schritten mit Dauer und benötigten Mitteln.",quality:"Plane einen Puffer ein und kennzeichne noch offene Voraussetzungen.",context:/\d+\s*(tage|wochen|stunden|minuten|euro)|budget|zeitraum|von .+ bis/i},
{pattern:/\b(zusammenfass\w*|fass\w*|text\w*|artikel\w*)\b/i,name:"Textbearbeitung",question:"Welcher Ausgangstext und welche Kernaussagen sollen berücksichtigt werden?",format:"Gib die Kernaussagen in kurzen Stichpunkten aus.",quality:"Bleibe beim Ausgangstext und füge keine neuen Tatsachen hinzu.",context:/text\s*:|artikel\s*:|quelle\s*:|folgend/i},
{pattern:/\b(bild\w*|foto\w*|logo\w*|illustration\w*)\b/i,name:"Bildidee",question:"Welches Motiv, welcher Stil, welche Farben und welcher Verwendungszweck sind gewünscht?",format:"Beschreibe Motiv, Bildaufbau, Licht und gewünschtes Seitenverhältnis.",quality:"Halte das Hauptmotiv klar erkennbar und vermeide widersprüchliche Stilvorgaben.",context:/stil|farbe|licht|format|hintergrund|motiv/i}
];
const p=profiles.find(p=>p.pattern.test(value))||{name:"Allgemeiner Auftrag",question:"Welches konkrete Ergebnis brauchst du und in welchem Zusammenhang?",format:"Lege ein passendes Ausgabeformat und einen gewünschten Umfang fest.",quality:"Kennzeichne fehlende Informationen und stelle bei Bedarf Rückfragen.",context:/zielgruppe|kontext|hintergrund|anfänger|empfänger/i};
const task=value.match(/\b(schreib\w*|erstell\w*|erklär\w*|vergleich\w*|analysier\w*|plane|planen|fasse|fass|prüf\w*|entwick\w*|vereinfach\w*|übersetz\w*|zeichn\w*|generier\w*|berechn\w*)\b[^.!?\n]*/i);
const format=value.match(/\b(tabelle\w*|liste\w*|stichpunkt\w*|absätz\w*|absatz|gliederung|json|betreff|\d+\s*(?:wörtern?|sätzen?|zeilen|punkten?))\b/i);
const limit=value.match(/\b(maximal|minimal|höchstens|mindestens|ohne|keine?|nur|freundlich|sachlich|formell|locker)\b[^.!?\n]*/i);
const placeholders=[...value.matchAll(/\[[^\]\n]+\]/g)].map(m=>m[0]);
const strengths=[],hints=[],additions=[];
if(task)strengths.push("Dein Auftrag "+quote(task[0])+" gibt die Richtung vor.");
else{hints.push("In "+quote(value)+" fehlt ein eindeutiger Arbeitsauftrag. "+p.question);additions.push("Meine konkrete Aufgabe: [gewünschtes Ergebnis].");}
if(p.context.test(value))strengths.push("Für den Bereich „"+p.name+"“ sind bereits Hinweise zum Kontext enthalten.");
else{hints.push(p.question);additions.push("Kontext und Zielgruppe: [passende Angaben ergänzen].");}
if(format)strengths.push("Das Format ist mit "+quote(format[0])+" bereits eingegrenzt.");
else{hints.push("Für deinen Bereich „"+p.name+"“ passt zum Beispiel: "+p.format);additions.push(p.format);}
if(limit)strengths.push("Deine Vorgabe "+quote(limit[0])+" begrenzt das Ergebnis.");
else{hints.push(p.quality);additions.push(p.quality);}
if(placeholders.length)hints.unshift("Fülle diese Platzhalter aus: "+[...new Set(placeholders)].join(", ")+".");
if(value.length<35)hints.push("Die Eingabe ist sehr kurz. Ergänze einen konkreten Anlass oder ein Beispiel, damit weniger geraten werden muss.");
if(/\b(kurz|knapp)\b/i.test(value)&&/\b(ausführlich|detailliert)\b/i.test(value))hints.unshift("Du verlangst sowohl eine kurze als auch eine ausführliche Antwort. Lege fest, welcher Teil kurz und welcher ausführlich sein soll.");
if(!hints.length)hints.push("Dein Auftrag enthält bereits Aufgabe, Kontext, Format und Grenzen. Prüfe als Nächstes, ob alle benötigten Ausgangsdaten enthalten sind. "+p.quality);
return {category:p.name,strengths,hints,revised:additions.length?value+"\n\n"+additions.join("\n"):value,hasAdditions:additions.length>0};
}

if($("practice-input")){
function useTemplate(t){$("practice-input").value=t.prompt;$("practice-feedback").textContent="„"+t.title+playgroundText("“ übernommen. Ersetze die Platzhalter durch deine Angaben.");$("practice-input").focus();}
addCategories($("suggestion-category"));
function fillSuggestions(){
const matches=filterTemplates("",$("suggestion-category").value);$("suggestion-template").replaceChildren();
for(const t of matches){const option=document.createElement("option");option.value=t.id;option.textContent=t.title;$("suggestion-template").append(option);}
$("suggestion-count").textContent=matches.length+playgroundText(" passende Vorlagen aus der Bibliothek");
}
$("suggestion-category").addEventListener("change",fillSuggestions);
$("use-suggestion").addEventListener("click",()=>{const t=templates.find(t=>t.id===$("suggestion-template").value);if(t)useTemplate(t);});
fillSuggestions();
const selected=new URLSearchParams(location.search).get("vorlage");
if(selected){const t=templates.find(t=>t.id===selected);if(t){$("suggestion-template").value=t.id;useTemplate(t);}else{$("practice-feedback").textContent=playgroundText("Diese Vorlage wurde nicht gefunden. Wähle eine Vorlage aus der Liste.");}}
$("clear-prompt").addEventListener("click",()=>{$("practice-input").value="";$("practice-feedback").textContent=playgroundText("Eingabe geleert. Du kannst einen neuen Prompt ausprobieren.");$("practice-input").focus();});
$("check-prompt").addEventListener("click",()=>{
const value=$("practice-input").value.trim();const box=$("practice-feedback");box.replaceChildren();
if(!value){box.textContent=playgroundText("Gib zuerst einen Prompt ein oder wähle eine Vorlage aus der Bibliothek.");$("practice-input").focus();return;}
const result=analysePrompt(value);
const intro=document.createElement("p");intro.textContent=playgroundText("Erkannter Schwerpunkt: ")+result.category+playgroundText(". Lokale, regelbasierte Analyse deiner Formulierungen; keine Bewertung durch eine KI.");
box.append(intro);
function addList(title,items){if(!items.length)return;const h=document.createElement("h4");h.textContent=title;const ul=document.createElement("ul");ul.className="feedback-list";for(const item of items){const li=document.createElement("li");li.textContent=item;ul.append(li);}box.append(h,ul);}
addList(playgroundText("Was dein Prompt bereits vorgibt"),result.strengths);
addList(playgroundText("Dazu passende Verbesserungen"),result.hints);
const h=document.createElement("h4");h.textContent=result.hasAdditions?playgroundText("Dein Prompt mit passenden Ergänzungen"):playgroundText("Dein Prompt zur weiteren Prüfung");
const p=document.createElement("p");p.id="improved-prompt";p.textContent=result.revised;
box.append(h,p);
if(result.hasAdditions){const use=document.createElement("button");use.type="button";use.className="action";use.textContent=playgroundText("Überarbeitung ins Eingabefeld übernehmen");
use.addEventListener("click",()=>{$("practice-input").value=result.revised;$("practice-input").focus();});box.append(use);}
});

}
if($("quiz-form")){
const clearQuizResult=()=>{$("quiz-result").replaceChildren();$("quiz-result").hidden=true;};
$("quiz-form").addEventListener("change",clearQuizResult);
$("quiz-form").addEventListener("submit",event=>{
event.preventDefault();
const answers=new FormData(event.currentTarget);
const questions=[
["q1","b","Wichtige Fakten prüfen: Auch eine sichere Formulierung kann Fehler enthalten."],
["q2","a","Eine konkrete Aufgabe mit Zielgruppe und Format erleichtert die Beurteilung des Ergebnisses."],
["q3","b","Für Übungen eignen sich ausgedachte Daten. Vertrauliche Informationen gehören nicht in öffentliche KI-Werkzeuge."]
];
if(questions.some(q=>!["a","b"].includes(answers.get(q[0])))){
const result=$("quiz-result");result.replaceChildren();result.textContent=playgroundText("Bitte beantworte zuerst alle drei Fragen.");result.hidden=false;return;
}
let score=0;const list=document.createElement("ul");list.className="feedback-list";
questions.forEach((q,index)=>{const correct=answers.get(q[0])===q[1];if(correct)score++;const li=document.createElement("li");li.textContent=(index+1)+": "+playgroundText(correct?"Richtig. ":"Noch einmal ansehen. ")+playgroundText(q[2]);list.append(li);});
const result=$("quiz-result");result.replaceChildren();
const heading=document.createElement("h3");heading.textContent=score+playgroundText(" von 3 Antworten richtig");
result.append(heading,list);result.hidden=false;
});
$("quiz-form").addEventListener("reset",clearQuizResult);


}
