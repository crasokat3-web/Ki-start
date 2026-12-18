"use strict";
(function () {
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
      byId(id).textContent = count.words + " Wörter · " + count.characters + " Zeichen";
    });
  }
  function edited() {
    showCounts();
    status.textContent = "Fassung oder Begründung geändert. Vergleiche erneut und prüfe deine Einschätzung am aktuellen Text.";
  }
  [first, second, reason].forEach(input => input.addEventListener("input", edited));
  byId("compare-results").addEventListener("click", () => {
    const a = first.value.trim(), b = second.value.trim();
    if (!a || !b) {
      status.textContent = "Fülle beide Fassungen aus, damit du sie vergleichen kannst.";
      (!a ? first : second).focus();
      return;
    }
    const countsA = stats(a), countsB = stats(b);
    const difference = countsB.words - countsA.words;
    const length = difference === 0 ? "Beide Fassungen haben gleich viele Wörter."
      : "Die Überarbeitung hat " + Math.abs(difference) + (Math.abs(difference) === 1 ? " Wort " : " Wörter ") + (difference > 0 ? "mehr." : "weniger.");
    status.textContent = (a === b ? "Die Texte sind bis auf äußere Leerzeichen identisch. " : "Die Texte unterscheiden sich. ")
      + length + " Daraus lässt sich keine bessere Qualität ableiten. "
      + (reason.value.trim() ? "Deine Begründung ist erfasst. Gleiche sie mit dem Arbeitsauftrag und den Lösungshinweisen ab."
        : "Nächster Schritt: Begründe oben deine Einschätzung mit einer konkreten Textstelle.");
  });
  function clear() {
    [first, second, reason].forEach(input => { input.value = ""; });
    showCounts();
    status.textContent = "Vergleich geleert. Du kannst zwei neue Fassungen eintragen.";
  }
  byId("clear-comparison").addEventListener("click", () => {
    clear();
    const reset = byId("exercise-review-reset");
    if (reset) reset.click();
    first.focus();
  });
  byId("clear-prompt").addEventListener("click", clear);
  byId("practice-input").addEventListener("input", () => {
    if (first.value || second.value) status.textContent = "Der Arbeitsauftrag wurde geändert. Prüfe, ob beide Fassungen noch zu demselben Auftrag gehören.";
  });
  byId("use-suggestion").addEventListener("click", () => {
    if (first.value || second.value) status.textContent = "Eine andere Vorlage wurde übernommen. Prüfe, ob deine Fassungen zum neuen Auftrag passen.";
  });
  showCounts();
  panel.hidden = false;
})();
