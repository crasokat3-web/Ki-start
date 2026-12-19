import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const data = { window: {} };
vm.runInNewContext(readFileSync("assets/knowledge-data.js", "utf8"), data);
const tests = data.window.KI_START_KNOWLEDGE_TESTS;
const url = file => pathToFileURL(resolve(file)).href;
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try {
  for (const width of [320, 768, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(url("wissenstests.html"));
    for (const test of tests) {
      const section = page.locator('#test-' + test.id);
      await section.locator("[data-evaluate]").click();
      assert((await section.locator("[data-result]").innerText()).includes("noch offen"));
      for (const [index, question] of test.questions.entries()) await section.locator('input[name="' + test.id + '-q' + (index + 1) + '"][value="' + question.answer + '"]').check();
      await section.locator("[data-evaluate]").click();
      assert((await section.locator("[data-result]").innerText()).includes("3 von 3 Antworten richtig"));
      assert.equal(await section.locator("[data-result] a").count(), 3);
      await section.locator('input[name="' + test.id + '-q1"][value="' + ((test.questions[0].answer + 1) % 3) + '"]').check();
      assert(await section.locator("[data-result]").isHidden());
      await section.locator("[data-evaluate]").click();
      assert((await section.locator("[data-result]").innerText()).includes("2 von 3 Antworten richtig"));
      await section.locator("[data-reset]").click();
      assert.equal(await section.locator("input:checked").count(), 0);
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Quiz overflow at " + width);
    for (const english of [false, true]) {
    await page.goto(url(english ? "abschlussprojekt-en.html" : "abschlussprojekt.html"));
    await page.locator("#project-build-summary").click();
    assert((await page.locator("#project-summary").inputValue()).includes(english ? "[undecided]" : "[offen]"));
    for (const id of ["goal", "questions", "draft", "checks", "revision", "reflection"]) await page.locator("#project-" + id).fill("Mein Arbeitsstand für " + id);
    for (let index = 0; index < 6; index++) await page.locator("#project-check-" + index).check();
    assert((await page.locator("#project-progress").innerText()).includes(english ? "not an independent assessment" : "keine unabhängige Bewertung"));
    await page.locator("#project-build-summary").click();
    assert((await page.locator("#project-summary").inputValue()).includes("Mein Arbeitsstand für revision"));
    if (english) {
      const downloadEvent=page.waitForEvent('download');
      await page.locator('#project-download').click();
      const download=await downloadEvent;
      assert.equal(download.suggestedFilename(),'ki-start-final-project-en.txt');
      const exported=readFileSync(await download.path(),'utf8');
      assert(exported.includes('Goal and instruction') && exported.includes('Result checklist'));
      assert(exported.includes('Mein Arbeitsstand für revision'));
      assert(!exported.includes('Ergebnisprüfung'));
      // Exercise the documented fallback without a headless clipboard permission prompt.
      await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value: undefined, configurable: true}));
      await page.locator('#project-copy').click();
      assert((await page.locator('#project-copy-status').innerText()).includes('manually'));
      assert.equal(await page.locator('#project-summary').evaluate(el => el.selectionEnd - el.selectionStart), (await page.locator('#project-summary').inputValue()).length);
    }
    await page.locator("#project-draft").fill("Überarbeiteter Arbeitsstand");
    assert(await page.locator("#project-summary-box").isHidden());
    assert.equal(await page.locator('input[id^="project-check-"]:checked').count(), 0);
    await page.locator("details").first().locator("summary").click();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Project overflow at " + width);
    await page.locator("#project-clear").click();
    assert.equal(await page.locator("#project-draft").inputValue(), "");
    await page.locator("#project-draft").fill("Nur bis zum Neuladen");
    await page.reload();
    assert.equal(await page.locator("#project-draft").inputValue(), "");
    await page.getByRole("link", { name: english ? "Open project prompt in the playground (German interface) →" : "Projektauftrag in der Spielwiese öffnen →", exact: true }).click();
    assert((await page.locator("#practice-input").inputValue()).includes(english ? "fictional club information day" : "fiktiven Vereins-Infotag"));
    assert((await page.locator("#practice-feedback").innerText()).includes(english ? "Final project loaded" : "Abschlussprojekt übernommen"));
    }
    assert.equal(errors.length, 0, errors.join("\n"));
    await context.close();
    console.log("Wissenstests und Abschlussprojekt bei " + width + "px: Auswertung, Kapitelverweise, Arbeitsblatt, Überarbeitung, Leeren, Neuladen und Projekttransfer erfolgreich.");
  }
  const offline = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } });
  const page = await offline.newPage();
  await page.goto(url("wissenstests.html"));
  await page.locator("details summary").first().click();
  assert(await page.getByText("Rückfragen schließen die konkreten Lücken.", { exact: false }).isVisible());
  assert.equal(await page.locator("[data-evaluate]:visible").count(), 0);
  await page.goto(url("abschlussprojekt.html"));
  await page.locator("#project-goal").fill("Ohne JavaScript bearbeiten");
  await page.locator("details summary").click();
  assert((await page.locator("details").innerText()).includes("39 Euro geplante Kosten"));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "No-JS project overflow");
  await page.goto(url("abschlussprojekt-en.html"));
  await page.locator("#project-goal").fill("Work without JavaScript");
  await page.locator("details summary").click();
  assert((await page.locator("details").innerText()).includes("39 euros in planned costs"));
  assert.equal(await page.locator('#project-build-summary:visible').count(),0);
  await page.locator('.language-switch a[lang="de"]').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'de');
  await offline.close();
  console.log("Fragen, Lösungen und Projektarbeitsblatt funktionieren auch ohne JavaScript.");
} finally { await browser.close(); }
