"use strict";
(function () {
const uiText = window.KI_START_PLAYGROUND?.text || (value => value);

  const byId = id => document.getElementById(id);
  const panel = byId("result-comparison");
  if (!panel) return;
  const first = byId("comparison-first"), second = byId("comparison-second");
  const reason = byId("comparison-reason"), status = byId("comparison-status");
  function stats(text) {
    return { words: (text.trim().match(/\S+/gu) || []).length, characters: Array.from(text).length };
  }
  function showCounts() {
    [[first, "comparison-first-count"], [second, "comparison-second-count"]].forEach(([input, id]) => {
      const count = stats(input.value);
      byId(id).textContent = count.words + uiText(" Wörter · ") + count.characters + uiText(" Zeichen");
    });
  }
  function edited() {
    showCounts();
    status.textContent = uiText("Fassung oder Begründung geändert. Vergleiche erneut und prüfe deine Einschätzung am aktuellen Text.");
  }
  [first, second, reason].forEach(input => input.addEventListener("input", edited));
  byId("compare-results").addEventListener("click", () => {
    const a = first.value.trim(), b = second.value.trim();
    if (!a || !b) {
      status.textContent = uiText("Fülle beide Fassungen aus, damit du sie vergleichen kannst.");
      (!a ? first : second).focus();
      return;
    }
    const countsA = stats(a), countsB = stats(b);
    const difference = countsB.words - countsA.words;
    const length = difference === 0 ? uiText("Beide Fassungen haben gleich viele Wörter.")
      : uiText("Die Überarbeitung hat ") + Math.abs(difference) + (Math.abs(difference) === 1 ? uiText(" Wort ") : uiText(" Wörter ")) + (difference > 0 ? uiText("mehr.") : uiText("weniger."));
    status.textContent = (a === b ? uiText("Die Texte sind bis auf äußere Leerzeichen identisch. ") : uiText("Die Texte unterscheiden sich. "))
      + length + uiText(" Daraus lässt sich keine bessere Qualität ableiten. ")
      + (reason.value.trim() ? uiText("Deine Begründung ist erfasst. Gleiche sie mit dem Arbeitsauftrag und den Lösungshinweisen ab.")
        : uiText("Nächster Schritt: Begründe oben deine Einschätzung mit einer konkreten Textstelle."));
  });
  function clear() {
    [first, second, reason].forEach(input => { input.value = ""; });
    showCounts();
    status.textContent = uiText("Vergleich geleert. Du kannst zwei neue Fassungen eintragen.");
  }
  byId("clear-comparison").addEventListener("click", () => {
    clear();
    const reset = byId("exercise-review-reset");
    if (reset) reset.click();
    first.focus();
  });
  byId("clear-prompt").addEventListener("click", clear);
  byId("practice-input").addEventListener("input", () => {
    if (first.value || second.value) status.textContent = uiText("Der Arbeitsauftrag wurde geändert. Prüfe, ob beide Fassungen noch zu demselben Auftrag gehören.");
  });
  byId("use-suggestion").addEventListener("click", () => {
    if (first.value || second.value) status.textContent = uiText("Eine andere Vorlage wurde übernommen. Prüfe, ob deine Fassungen zum neuen Auftrag passen.");
  });
  showCounts();
  panel.hidden = false;
})();
