"use strict";
window.KI_START_PROJECT_PROMPT="Hilf mir beim fiktiven Vereins-Infotag. Ausgangsnotizen: Der Infotag ist vorläufig für Samstag um 14 Uhr vorgesehen; der Raum ist offen. Mia prüft den Flyer bis Mittwoch. Sam fragt bis Donnerstag nach Stühlen. Für Getränke sind Person und Frist offen. Geplante Kosten: Druck 12 Euro, Getränke 18 Euro, Material 9 Euro. Budget: 50 Euro. Erstelle eine Tabelle mit Aufgabe, Person und Frist; fehlende Angaben als „offen“. Formuliere genau zwei Rückfragen zu Raum und Getränkezuständigkeit. Schreibe einen vorläufigen Einladungstext mit höchstens 80 Wörtern, ohne einen Raum oder Zusagen zu erfinden. Zeige die Rechnung für geplante Gesamtkosten und verbleibenden Budgetpuffer. Halte den Termin ausdrücklich vorläufig. Erfinde keine Testergebnisse und keine kommerziellen Erfolge.";
window.KI_START_PROJECT_PROMPT_EN="Help me plan a fictional club information day. Source notes: The information day is tentatively planned for Saturday at 2 pm; the room is undecided. Mia will check the flyer by Wednesday. Sam will ask about chairs by Thursday. Responsibility and the deadline for drinks are undecided. Planned costs: printing 12 euros, drinks 18 euros, materials 9 euros. Budget: 50 euros. Create a table with task, person and deadline; mark missing details as undecided. Ask exactly two follow-up questions about the room and responsibility for drinks. Write a provisional invitation of no more than 80 words without inventing a room or commitments. Show the calculation for total planned costs and the remaining budget. Keep the date explicitly tentative. Do not invent test results or commercial success. Respond in English.";
(function(){
const uiText = window.KI_START_PLAYGROUND?.text || (value => value);

 const query=new URLSearchParams(location.search);
 const id=query.get("projekt");
 const input=document.getElementById("practice-input"),feedback=document.getElementById("practice-feedback");
 if(!id||!input||!feedback)return;
 if(id!=="vereins-infotag"){feedback.textContent=uiText("Dieses Abschlussprojekt wurde nicht gefunden. Wähle eine Vorlage oder Lernübung.");return;}
 if(query.has("lektion")||query.has("vorlage")){feedback.textContent=uiText("Mehrere Aufgaben wurden angefordert. Öffne das Abschlussprojekt über seinen eigenen Link, damit der richtige Auftrag geladen wird.");return;}
 const english=document.documentElement?.lang==="en"||query.get("sprache")==="en";
 input.value=english?window.KI_START_PROJECT_PROMPT_EN:window.KI_START_PROJECT_PROMPT;
 feedback.textContent=english?(document.documentElement?.lang==="en"?"Final project loaded: club information day. Check your prompt locally and compare your versions. Live AI responses are not enabled yet.":"Final project loaded: club information day. The prompt is in English; this playground interface is currently in German. Live AI responses are not enabled yet."):"Abschlussprojekt übernommen: Vereins-Infotag. Prüfe deinen Auftrag lokal und vergleiche deine Fassungen. Die echte KI-Antwort ist noch nicht freigeschaltet.";
})();
