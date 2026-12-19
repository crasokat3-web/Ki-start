"use strict";
(function () {
  const tests = window.KI_START_KNOWLEDGE_TESTS || [];
  const english = document.documentElement?.lang === "en";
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
        result.textContent = english ? "Answer all three questions in this area first. Question " + (missing + 1) + " is still unanswered." : "Beantworte zuerst alle drei Fragen in diesem Bereich. Frage " + (missing + 1) + " ist noch offen.";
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
        explanation.textContent = (english ? (correct ? "Correct. " : "Take another look. ") : (correct ? "Richtig. " : "Noch einmal ansehen. ")) + question.explanation;
        const answer = document.createElement("p");
        answer.textContent = (english ? "Correct answer: " : "Passende Antwort: ") + question.options[question.answer];
        const link = document.createElement("a");
        link.href = question.chapter;
        const translated = /-en\.html(?:#|$)/.test(question.chapter);
        link.textContent = english ? (translated ? "Read the related chapter →" : "Read the related chapter (German) →") : "Passendes Kapitel nachlesen →";
        if (english) link.lang = translated ? "en" : "de";
        item.append(explanation, answer, link);
        list.append(item);
      });
      const heading = document.createElement("h3");
      heading.textContent = english ? score + " of " + test.questions.length + " answers correct" : score + " von " + test.questions.length + " Antworten richtig";
      const next = document.createElement("p");
      next.textContent = score === test.questions.length
        ? (english ? "All answers in this self-test are correct. Apply what you have learned in the final project." : "Alle Fragen dieses Selbsttests sind richtig beantwortet. Wende das Wissen jetzt im Abschlussprojekt an.")
        : (english ? "Read the linked chapters for topics you are unsure about, then try the test again." : "Lies die verlinkten Kapitel zu deinen offenen Themen und probiere den Test danach erneut.");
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
