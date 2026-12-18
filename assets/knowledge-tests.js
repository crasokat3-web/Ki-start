"use strict";
(function () {
  const tests = window.KI_START_KNOWLEDGE_TESTS || [];
  for (const section of document.querySelectorAll("[data-knowledge-test]")) {
    const test = tests.find(test => test.id === section.dataset.knowledgeTest);
    if (!test) continue;
    const fieldsets = [...section.querySelectorAll("[data-question]")];
    const result = section.querySelector("[data-result]");
    function invalidate() {
      result.replaceChildren();
      result.hidden = true;
    }
    section.querySelector(".knowledge-controls").hidden = false;
    section.querySelector("[data-evaluate]").addEventListener("click", () => {
      const selected = fieldsets.map(fieldset => fieldset.querySelector("input:checked"));
      const missing = selected.findIndex(answer => !answer);
      result.replaceChildren();
      result.hidden = false;
      if (missing !== -1) {
        result.textContent = "Beantworte zuerst alle drei Fragen in diesem Bereich. Frage " + (missing + 1) + " ist noch offen.";
        fieldsets[missing].querySelector("input").focus();
        return;
      }
      let score = 0;
      const list = document.createElement("ol");
      test.questions.forEach((question, index) => {
        const correct = selected[index].value === String(question.answer);
        if (correct) score++;
        const item = document.createElement("li");
        const explanation = document.createElement("p");
        explanation.textContent = (correct ? "Richtig. " : "Noch einmal ansehen. ") + question.explanation;
        const answer = document.createElement("p");
        answer.textContent = "Passende Antwort: " + question.options[question.answer];
        const link = document.createElement("a");
        link.href = question.chapter;
        link.textContent = "Passendes Kapitel nachlesen →";
        item.append(explanation, answer, link);
        list.append(item);
      });
      const heading = document.createElement("h3");
      heading.textContent = score + " von " + test.questions.length + " Antworten richtig";
      const next = document.createElement("p");
      next.textContent = score === test.questions.length
        ? "Alle Fragen dieses Selbsttests sind richtig beantwortet. Wende das Wissen jetzt im Abschlussprojekt an."
        : "Lies die verlinkten Kapitel zu deinen offenen Themen und probiere den Test danach erneut.";
      result.append(heading, list, next);
      result.focus();
    });
    section.querySelector("[data-reset]").addEventListener("click", () => {
      for (const input of section.querySelectorAll('input[type="radio"]')) input.checked = false;
      invalidate();
      fieldsets[0].querySelector("input").focus();
    });
    section.addEventListener("change", invalidate);
  }
})();
