import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = path => readFileSync(path, "utf8");
class Element {
  constructor() { this.children = []; this.events = {}; this.style = {}; this.hidden = true; this.checked = false; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  addEventListener(type, handler) { this.events[type] = handler; }
}
const ids = ["exercise-review", "exercise-review-name", "exercise-source", "exercise-checklist", "exercise-review-status", "exercise-review-reset", "practice-input", "clear-prompt", "use-suggestion", "practice-feedback"];
function boot(id) {
  const nodes = Object.fromEntries(ids.map(id => [id, new Element()]));
  const context = { window: {}, location: { search: "?lektion=" + encodeURIComponent(id) }, URLSearchParams,
    document: { getElementById: id => nodes[id] || null, createElement: () => new Element() } };
  vm.createContext(context);
  vm.runInContext(read("assets/lesson-prompts.js"), context);
  vm.runInContext(read("assets/exercise-checks.js"), context);
  vm.runInContext(read("assets/exercise-review.js"), context);
  return { nodes, context };
}
const catalogue = boot("").context.window;
assert.equal(Object.keys(catalogue.KI_START_LESSON_PROMPTS).length, 25);
assert.deepEqual(Object.keys(catalogue.KI_START_EXERCISE_CHECKS).sort(), Object.keys(catalogue.KI_START_LESSON_PROMPTS).sort());
for (const [id, criterion] of Object.entries(catalogue.KI_START_EXERCISE_CHECKS)) {
  const [page, anchor] = criterion.source.split("#");
  const html = read(page);
  assert(html.includes('id="' + anchor + '"'));
  assert(html.includes(criterion.criterion), id + " criterion agrees with source");
  const { nodes: n } = boot(id);
  assert(!n["exercise-review"].hidden);
  assert.equal(n["exercise-source"].href, criterion.source);
  const inputs = n["exercise-checklist"].children.map(label => label.children[0]);
  assert.equal(inputs.length, 3);
  assert(n["exercise-review-status"].children[0].textContent.startsWith("0 von 3"));
  inputs[0].checked = true; inputs[0].events.change();
  assert.equal(n["exercise-review-status"].children[1].children.length, 2);
  for (const reset of [() => n["practice-input"].events.input(), () => n["clear-prompt"].events.click(), () => n["use-suggestion"].events.click(), () => n["exercise-review-reset"].events.click(), () => n["practice-feedback"].events.click({ target: { closest: () => true } })]) {
    inputs.forEach(input => { input.checked = true; }); inputs[0].events.change();
    assert(n["exercise-review-status"].children[0].textContent.includes("keine unabhängige Bestätigung"));
    reset(); assert(inputs.every(input => !input.checked));
    assert(n["exercise-review-status"].children[0].textContent.startsWith("0 von 3"));
  }
}
for (const id of ["", "unknown", "__proto__", "constructor", "<script>alert(1)</script>"]) assert(boot(id).nodes["exercise-review"].hidden);
const html = read("spielwiese.html");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
assert(scripts.indexOf("assets/lesson-prompts.js") < scripts.indexOf("assets/exercise-review.js"));
assert(scripts.indexOf("assets/exercise-checks.js") < scripts.indexOf("assets/exercise-review.js"));
for (const file of scripts) new vm.Script(read(file));
assert(!/localStorage|sessionStorage|fetch\(|innerHTML/.test(read("assets/exercise-review.js")));
console.log("Passed: all 25 exercise criteria, source links, partial/complete feedback, five reset paths, invalid IDs, script order and syntax; no storage or network added.");
