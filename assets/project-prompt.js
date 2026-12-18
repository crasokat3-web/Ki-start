"use strict";
window.KI_START_PROJECT_PROMPT="Hilf mir beim fiktiven Vereins-Infotag. Ausgangsnotizen: Der Infotag ist vorläufig für Samstag um 14 Uhr vorgesehen; der Raum ist offen. Mia prüft den Flyer bis Mittwoch. Sam fragt bis Donnerstag nach Stühlen. Für Getränke sind Person und Frist offen. Geplante Kosten: Druck 12 Euro, Getränke 18 Euro, Material 9 Euro. Budget: 50 Euro. Erstelle eine Tabelle mit Aufgabe, Person und Frist; fehlende Angaben als „offen“. Formuliere genau zwei Rückfragen zu Raum und Getränkezuständigkeit. Schreibe einen vorläufigen Einladungstext mit höchstens 80 Wörtern, ohne einen Raum oder Zusagen zu erfinden. Zeige die Rechnung für geplante Gesamtkosten und verbleibenden Budgetpuffer. Halte den Termin ausdrücklich vorläufig. Erfinde keine Testergebnisse und keine kommerziellen Erfolge.";
(function(){
 const query=new URLSearchParams(location.search);
 const id=query.get("projekt");
 const input=document.getElementById("practice-input"),feedback=document.getElementById("practice-feedback");
 if(!id||!input||!feedback)return;
 if(id!=="vereins-infotag"){feedback.textContent="Dieses Abschlussprojekt wurde nicht gefunden. Wähle eine Vorlage oder Lernübung.";return;}
 if(query.has("lektion")||query.has("vorlage")){feedback.textContent="Mehrere Aufgaben wurden angefordert. Öffne das Abschlussprojekt über seinen eigenen Link, damit der richtige Auftrag geladen wird.";return;}
 input.value=window.KI_START_PROJECT_PROMPT;
 feedback.textContent="Abschlussprojekt übernommen: Vereins-Infotag. Prüfe deinen Auftrag lokal und vergleiche deine Fassungen. Die echte KI-Antwort ist noch nicht freigeschaltet.";
})();
