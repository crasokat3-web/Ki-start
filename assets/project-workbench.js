"use strict";
(function () {
  const byId = id => document.getElementById(id);
  if (!byId("project-tools")) return;
  const fields = ["goal", "questions", "draft", "checks", "revision", "reflection"];
  const labels = ["Ziel und Arbeitsauftrag", "Rückfragen", "Erster Entwurf", "Unabhängige Prüfung", "Überarbeitete Fassung", "Testplan und Rückblick"];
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
    progress.textContent = filled + " von " + inputs.length + " Arbeitsfeldern ausgefüllt; " + checked + " von " + checks.length + " Kriterien selbst geprüft. "
      + (filled === inputs.length && checked === checks.length
        ? "Dein Arbeitsstand ist vollständig ausgefüllt und selbst geprüft. Vergleiche ihn mit den Lösungshinweisen; dies ist keine unabhängige Bewertung."
        : "Ergänze offene Arbeitsfelder und prüfe dein Ergebnis an den Kriterien. Du kannst auch einen Zwischenstand zusammenstellen.");
  }
  inputs.forEach(input => input.addEventListener("input", () => {
    checks.forEach(check => { check.checked = false; });
    invalidateSummary();
    render();
  }));
  checks.forEach(check => check.addEventListener("change", () => { invalidateSummary(); render(); }));
  byId("project-build-summary").addEventListener("click", () => {
    generation++;
    const sections = inputs.map((input, index) => labels[index] + "\n" + (input.value.trim() || "[offen]"));
    const checklist = checks.map(check => (check.checked ? "[selbst geprüft] " : "[noch offen] ") + check.parentElement.textContent.trim());
    summary.value = "KI START · Abschlussprojekt Vereins-Infotag\nArbeitsstand · eigene Angaben, keine automatische Bewertung\n\n"
      + sections.join("\n\n") + "\n\nErgebnisprüfung\n" + checklist.join("\n");
    box.hidden = false;
    byId("project-copy-status").textContent = "Arbeitsstand erstellt. Kopiere ihn, bevor du diese Seite verlässt.";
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
      link.download = "ki-start-abschlussprojekt.txt";
      document.body.append(link);
      link.click();
      byId("project-copy-status").textContent = "Download angefordert. Prüfe die Datei in deinen Downloads. Die Datei enthält deine eigenen Eingaben und Selbsteinschätzungen.";
    } catch {
      byId("project-copy-status").textContent = "Der Download ist hier nicht verfügbar. Kopiere den Arbeitsstand oder markiere ihn manuell.";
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
      if (version === generation) byId("project-copy-status").textContent = "Arbeitsstand kopiert. Du kannst ihn jetzt in deinen eigenen Notizen einfügen.";
    } catch {
      if (version !== generation) return;
      byId("project-copy-status").textContent = "Automatisches Kopieren ist hier nicht verfügbar. Markiere den Arbeitsstand im Textfeld und kopiere ihn manuell.";
      summary.focus();
      summary.select();
    }
  });
  byId("project-clear").addEventListener("click", () => {
    inputs.forEach(input => { input.value = ""; });
    checks.forEach(check => { check.checked = false; });
    invalidateSummary();
    render();
    byId("project-clear-status").textContent = "Arbeitsblatt geleert.";
    inputs[0].focus();
  });
  byId("project-tools").hidden = false;
  render();
})();
