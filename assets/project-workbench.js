"use strict";
(function () {
  const english = document.documentElement?.lang === "en";
  const tr = (de, en) => english ? en : de;
  const byId = id => document.getElementById(id);
  if (!byId("project-tools")) return;
  const fields = ["goal", "questions", "draft", "checks", "revision", "reflection"];
  const labels = [tr("Ziel und Arbeitsauftrag", "Goal and instruction"), tr("Rückfragen", "Follow-up questions"), tr("Erster Entwurf", "First draft"), tr("Unabhängige Prüfung", "Independent check"), tr("Überarbeitete Fassung", "Revised version"), tr("Testplan und Rückblick", "Test plan and reflection")];
  const inputs = fields.map(field => byId("project-" + field));
  const checks = [...document.querySelectorAll('input[id^="project-check-"]')];
  const progress = byId("project-progress");
  const summary = byId("project-summary"), box = byId("project-summary-box");
  let generation = 0;
  function invalidateSummary() {
    generation++;
    summary.value = "";
    box.hidden = true;
    byId("project-copy-status").textContent = "";
    byId("project-clear-status").textContent = "";
  }
  function render() {
    const filled = inputs.filter(input => input.value.trim()).length;
    const checked = checks.filter(input => input.checked).length;
    progress.textContent = (english
      ? `${filled} of ${inputs.length} worksheet fields completed; ${checked} of ${checks.length} criteria self-checked. `
      : filled + " von " + inputs.length + " Arbeitsfeldern ausgefüllt; " + checked + " von " + checks.length + " Kriterien selbst geprüft. ")
      + (filled === inputs.length && checked === checks.length
        ? tr("Dein Arbeitsstand ist vollständig ausgefüllt und selbst geprüft. Vergleiche ihn mit den Lösungshinweisen; dies ist keine unabhängige Bewertung.", "Your worksheet is complete and self-checked. Compare it with the solution hints; this is not an independent assessment.")
        : tr("Ergänze offene Arbeitsfelder und prüfe dein Ergebnis an den Kriterien. Du kannst auch einen Zwischenstand zusammenstellen.", "Complete the missing fields and check your results against the criteria. You can also compile work in progress."));
  }
  inputs.forEach(input => input.addEventListener("input", () => {
    checks.forEach(check => { check.checked = false; });
    invalidateSummary();
    render();
  }));
  checks.forEach(check => check.addEventListener("change", () => { invalidateSummary(); render(); }));
  byId("project-build-summary").addEventListener("click", () => {
    generation++;
    const sections = inputs.map((input, index) => labels[index] + "\n" + (input.value.trim() || tr("[offen]", "[undecided]")));
    const checklist = checks.map(check => (check.checked ? tr("[selbst geprüft] ", "[self-checked] ") : tr("[noch offen] ", "[not yet checked] ")) + check.parentElement.textContent.trim());
    summary.value = tr("KI START · Abschlussprojekt Vereins-Infotag\nArbeitsstand · eigene Angaben, keine automatische Bewertung\n\n", "KI START · Final project: club information day\nWork in progress · your own entries, no automatic assessment\n\n")
      + sections.join("\n\n") + tr("\n\nErgebnisprüfung\n", "\n\nResult checklist\n") + checklist.join("\n");
    box.hidden = false;
    byId("project-copy-status").textContent = tr("Arbeitsstand erstellt. Kopiere ihn, bevor du diese Seite verlässt.", "Your work has been compiled. Copy or download it before leaving this page.");
    summary.focus();
  });
  byId("project-download").addEventListener("click", () => {
    if (box.hidden || !summary.value) return;
    let url;
    const link = document.createElement("a");
    try {
      const file = new Blob(["\ufeff", summary.value], { type: "text/plain;charset=utf-8" });
      url = URL.createObjectURL(file);
      link.href = url;
      link.download = tr("ki-start-abschlussprojekt.txt", "ki-start-final-project-en.txt");
      document.body.append(link);
      link.click();
      byId("project-copy-status").textContent = tr("Download angefordert. Prüfe die Datei in deinen Downloads. Die Datei enthält deine eigenen Eingaben und Selbsteinschätzungen.", "Download requested. Check your downloads. The file contains your own entries and self-assessment.");
    } catch {
      byId("project-copy-status").textContent = tr("Der Download ist hier nicht verfügbar. Kopiere den Arbeitsstand oder markiere ihn manuell.", "Downloading is not available here. Copy your work or select it manually.");
      summary.focus();
      summary.select();
    } finally {
      link.remove();
      if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  byId("project-copy").addEventListener("click", async () => {
    if (box.hidden || !summary.value) return;
    const version = generation, value = summary.value;
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      if (version === generation) byId("project-copy-status").textContent = tr("Arbeitsstand kopiert. Du kannst ihn jetzt in deinen eigenen Notizen einfügen.", "Your work has been copied. You can now paste it into your own notes.");
    } catch {
      if (version !== generation) return;
      byId("project-copy-status").textContent = tr("Automatisches Kopieren ist hier nicht verfügbar. Markiere den Arbeitsstand im Textfeld und kopiere ihn manuell.", "Automatic copying is not available here. Select your work in the text field and copy it manually.");
      summary.focus();
      summary.select();
    }
  });
  byId("project-clear").addEventListener("click", () => {
    inputs.forEach(input => { input.value = ""; });
    checks.forEach(check => { check.checked = false; });
    invalidateSummary();
    render();
    byId("project-clear-status").textContent = tr("Arbeitsblatt geleert.", "Worksheet cleared.");
    inputs[0].focus();
  });
  byId("project-tools").hidden = false;
  render();
})();
