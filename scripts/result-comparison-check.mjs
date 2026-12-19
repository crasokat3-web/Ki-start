import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = file => readFileSync(file, "utf8");
class Element {
  constructor() { this.value = ""; this.textContent = ""; this.hidden = true; this.checked = false; this.children = []; this.events = {}; this.style = {}; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  addEventListener(type, handler) { (this.events[type] ||= []).push(handler); }
  fire(type) { for (const handler of this.events[type] || []) handler(); }
  click() { this.fire("click"); }
  focus() { this.focused = true; }
}
const ids = ["result-comparison", "comparison-first", "comparison-second", "comparison-reason", "comparison-status", "comparison-first-count", "comparison-second-count", "compare-results", "clear-comparison", "clear-prompt", "practice-input", "use-suggestion", "exercise-review", "exercise-review-name", "exercise-source", "exercise-checklist", "exercise-review-status", "exercise-review-reset", "practice-feedback"];
const nodes = Object.fromEntries(ids.map(id => [id, new Element()]));
const context = { window: {}, location: { search: "?lektion=einstieg-5" }, URLSearchParams,
  document: { getElementById: id => nodes[id] || null, createElement: () => new Element() } };
vm.createContext(context);
for (const file of ["assets/lesson-prompts.js", "assets/exercise-checks.js", "assets/exercise-review.js", "assets/result-comparison.js"]) vm.runInContext(read(file), context);
const n = id => nodes[id], status = () => n("comparison-status").textContent;
assert(!n("result-comparison").hidden);
assert.equal(n("comparison-first-count").textContent, "0 Wörter · 0 Zeichen");
n("compare-results").click(); assert(status().includes("beide Fassungen")); assert(n("comparison-first").focused);
n("comparison-first").value = " \n "; n("comparison-second").value = "Text";
n("compare-results").click(); assert(status().includes("beide Fassungen"));
n("comparison-first").value = "Hallo Ben"; n("comparison-second").value = "";
n("compare-results").click(); assert(n("comparison-second").focused);
n("comparison-second").value = "Hallo Ben am Samstag"; n("comparison-first").fire("input"); n("comparison-second").fire("input");
assert.equal(n("comparison-first-count").textContent, "2 Wörter · 9 Zeichen");
n("compare-results").click(); assert(status().includes("2 Wörter mehr")); assert(status().includes("Nächster Schritt"));
n("comparison-reason").value = "Samstag ergänzt den im Auftrag genannten Tag."; n("compare-results").click(); assert(status().includes("Begründung ist erfasst"));
n("comparison-second").value = " Hallo Ben \n"; n("compare-results").click(); assert(status().includes("identisch")); assert(status().includes("gleich viele Wörter"));
n("comparison-second").value = "Hallo"; n("compare-results").click(); assert(status().includes("1 Wort weniger"));
for (const id of ["comparison-first", "comparison-second"]) {
  const check = n("exercise-checklist").children[0].children[0]; check.checked = true;
  n(id).value = "Grüße\tBen\n🙂"; n(id).fire("input"); assert(!check.checked, "Draft editing resets exercise self-review");
  assert.equal(n(id + "-count").textContent, "3 Wörter · 11 Zeichen"); assert(status().includes("geändert"));
}
n("practice-input").fire("input"); assert(status().includes("Arbeitsauftrag wurde geändert"));
n("use-suggestion").click(); assert(status().includes("andere Vorlage"));
n("comparison-first").value = '<img src=x onerror=alert(1)>'; n("comparison-first").fire("input");
assert(n("comparison-first").value.startsWith("<img"));
for (const clear of ["clear-comparison", "clear-prompt"]) {
  for (const field of ["comparison-first", "comparison-second", "comparison-reason"]) n(field).value = "Test";
  n(clear).click(); assert(["comparison-first", "comparison-second", "comparison-reason"].every(id => n(id).value === ""));
  assert.equal(n("comparison-first-count").textContent, "0 Wörter · 0 Zeichen"); assert(status().includes("geleert"));
}
vm.runInNewContext(read("assets/result-comparison.js"), { window: {}, document: { getElementById: () => null } });
assert(!/localStorage|sessionStorage|fetch\(|innerHTML/.test(read("assets/result-comparison.js")));
console.log("Passed: missing drafts, empty text, identical/different drafts, word and Unicode counts, reflection, reset integration, prompt changes and safe text handling.");
