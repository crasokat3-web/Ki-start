"use strict";
(function () {
const uiText = window.KI_START_PLAYGROUND?.text || (value => value);

  const byId = id => document.getElementById(id);
  const panel = byId("exercise-review");
  if (!panel) return;
  const id = new URLSearchParams(location.search).get("lektion");
  const lessons = window.KI_START_LESSON_PROMPTS || {};
  const checks = window.KI_START_EXERCISE_CHECKS || {};
  if (!Object.prototype.hasOwnProperty.call(lessons, id) ||
      !Object.prototype.hasOwnProperty.call(checks, id)) return;
  const lesson = lessons[id], check = checks[id];
  byId("exercise-review-name").textContent = lesson.title;
  byId("exercise-source").href = check.source;
  if(window.KI_START_PLAYGROUND?.english) {
    const translated = /-en\.html(?:#|$)/.test(check.source);
    byId("exercise-source").lang = translated ? "en" : "de";
    byId("exercise-source").textContent = translated
      ? "Read the task and solution hints →"
      : "Read the original task and solution hints (German) →";
  }
  const criteria = [
    check.criterion,
    uiText("Ich habe das Ergebnis mit den Angaben und Grenzen des Arbeitsauftrags abgeglichen."),
    uiText("Ich kann meine Bewertung an einer konkreten Stelle meines Ergebnisses begründen.")
  ];
  const inputs = criteria.map((criterion, index) => {
    const label = document.createElement("label");
    label.style.display = "block";
    label.style.marginBlock = "1rem";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.id = "exercise-criterion-" + index;
    const text = document.createElement("span");
    text.textContent = " " + criterion;
    label.append(input, text);
    byId("exercise-checklist").append(label);
    input.addEventListener("change", render);
    return input;
  });
  function render() {
    const open = criteria.filter((_, index) => !inputs[index].checked);
    const status = byId("exercise-review-status");
    status.replaceChildren();
    const summary = document.createElement("p");
    summary.textContent = open.length
      ? (criteria.length - open.length) + uiText(" von ") + criteria.length + uiText(" Punkten selbst geprüft. Nächster Schritt: Prüfe diese offenen Punkte und überarbeite deinen Auftrag bei Bedarf.")
      : uiText("Alle Punkte selbst geprüft. Vergleiche dein Ergebnis jetzt mit den Lösungshinweisen. Das ist keine unabhängige Bestätigung der Richtigkeit.");
    status.append(summary);
    if (open.length) {
      const list = document.createElement("ul");
      list.className = "feedback-list";
      open.forEach(criterion => {
        const item = document.createElement("li");
        item.textContent = criterion;
        list.append(item);
      });
      status.append(list);
    }
  }
  function reset() { inputs.forEach(input => { input.checked = false; }); render(); }
  byId("exercise-review-reset").addEventListener("click", reset);
  byId("practice-input").addEventListener("input", reset);
  ["comparison-first", "comparison-second"].forEach(id => {
    const input = byId(id);
    if (input) input.addEventListener("input", reset);
  });
  ["clear-prompt", "use-suggestion"].forEach(id => byId(id).addEventListener("click", reset));
  // Improvements are inserted by app.js without a native input event.
  byId("practice-feedback").addEventListener("click", event => {
    if (event.target.closest("button")) reset();
  });
  panel.hidden = false;
  render();
})();
