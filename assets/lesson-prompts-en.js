"use strict";
window.KI_START_LESSON_PROMPTS={
  "einstieg-1": {
    "title": "Turn a vague request into an instruction",
    "prompt": "Write a friendly message cancelling an appointment with Tom. Our private appointment on Tuesday needs to be moved. Ask for another appointment next week. No more than 70 words. Do not invent a reason or an exact alternative date."
  },
  "einstieg-2": {
    "title": "Spot an invented reason",
    "prompt": "Revise this draft: “Hi Tom, I cannot come on Tuesday because of my night shift. Thursday at 6 pm works for me.” Known facts: the Tuesday appointment is being moved; an alternative is to be found next week. Remove the invented reason and the unagreed fixed time. Write briefly and politely."
  },
  "einstieg-3": {
    "title": "Compare two versions meaningfully",
    "prompt": "Compare these two messages for completeness, friendly tone and unsupported details. Requirements: cancel Friday's appointment with Lea, suggest next week, no reason, no more than 60 words. Text A: [your version]. Text B: “Hi Lea, unfortunately I need to cancel our appointment on Friday. Would you have time next week instead? Best wishes!” Give a short reason for each criterion."
  },
  "einstieg-4": {
    "title": "Clarify first, then write",
    "prompt": "Help me in two steps with an invitation to my fictional friend Ben for Saturday. The time and meeting point are missing. First ask exactly two questions about these details and wait for my answer. Do not write an invitation yet or invent details. After my answer: a friendly invitation of no more than 50 words."
  },
  "einstieg-5": {
    "title": "Write a complete follow-up instruction",
    "prompt": "Write a friendly invitation to my fictional friend Ben for Saturday at 3 pm at the city park entrance. Ask whether he has time. No more than 50 words. Do not invent an occasion, other guests or acceptance. This request contains all necessary details; do not rely on assumed conversation history."
  },
  "ki-grundlagen-1": {
    "title": "Choose the right tool",
    "prompt": "Compare these tasks: calculate 48 plus 27; turn bullet points into an invitation; find open tasks in notes. Explain for beginners which task can use a fixed calculation rule and where language processing can help. Output a table and suggest a suitable result check for each task."
  },
  "ki-grundlagen-2": {
    "title": "Separate supported and invented details",
    "prompt": "Check this answer using only the source. Source: “The course starts at 2 pm. It lasts two hours. The participation fee has not been decided.” Answer: “The course ends at 4 pm and costs 25 euros.” Output a table with claim, classification as stated/deduced/unsupported and reason."
  },
  "ki-grundlagen-3": {
    "title": "Define a checking strategy",
    "prompt": "Develop a short checking strategy for three cases: an invoice total, a summary of an existing text and an alleged quotation from a website. For each, name an independent checking step and explain why confirmation by the same AI is not evidence."
  },
  "ki-grundlagen-4": {
    "title": "Correct an exaggerated summary",
    "prompt": "Check this summary only against the source. Source: “The workshop is planned for Friday at 10 am. The room is undecided. Lea will ask about a room by Tuesday. Costs have not been discussed.” Summary: “The workshop takes place on Friday at 10 am in room 4 and is free.” For each claim give evidence status and reason. Then write a corrected summary of no more than 60 words. Preserve uncertainty and invent no details."
  },
  "ki-grundlagen-5": {
    "title": "Check calculations independently",
    "prompt": "Check this fictional invoice: 3 notebooks at 4 euros each and 2 pens at 3 euros each. Claimed total: 21 euros. Show both subtotals and the total. Compare with the claimed amount. Use only the given prices; do not invent tax, shipping or discounts."
  },
  "ki-tools-1": {
    "title": "Define five requirements",
    "prompt": "Help me define requirements for a tool that converts anonymised club notes into task lists. Give five testable must-have requirements and two optional features. I need text output only, no automatic emails or account connections."
  },
  "ki-tools-2": {
    "title": "Find an invented responsibility",
    "prompt": "Check the evidence for this table row: “Mia will book the room by Wednesday.” Source notes: “Mia will check the flyer by Wednesday. The room is undecided. Ben will ask about a date next week.” Identify incorrect assignments and produce a corrected task list. Invent no details."
  },
  "ki-tools-3": {
    "title": "Document a comparison clearly",
    "prompt": "Create a blank comparison table for tools A and B using completeness, unsupported details, format compliance and correction time as criteria. Add a column for concrete observations. Do not invent results or tool ratings."
  },
  "ki-tools-4": {
    "title": "Compare quality and effort together",
    "prompt": "Evaluate only these fictional test data: A: preparation 2 minutes, output check 1 minute, correction 9 minutes; one invented deadline. B: preparation 3 minutes, output check 2 minutes, correction 2 minutes; missing deadline remains undecided. Calculate total time per tool, compare data quality and name a useful further test. Do not make a general product recommendation from this single trial."
  },
  "ki-tools-5": {
    "title": "Plan a second test with equal conditions",
    "prompt": "Create an unfilled test sheet for tools A and B. Both receive: “Nora will check the flyer by Tuesday. Room undecided.” Requirement: a table with task, person and deadline; mark missing details as undecided. Criteria: completeness, invented details, format, preparation time, checking time, correction time. Enter no results or ratings. Write the identical test instruction for both tools."
  },
  "ki-alltag-1": {
    "title": "Make a polite request precise",
    "prompt": "Write an informal and polite request to the fictional neighbour Nora. I would like to borrow her ladder for about two hours on Saturday. Ask for permission and a suitable collection time. No more than 70 words. Do not assume agreement or invent a fixed collection time."
  },
  "ki-alltag-2": {
    "title": "Correct an overfilled plan",
    "prompt": "Plan a 90-minute time slot. Tasks: cleaning 40 minutes, shopping 35 minutes, organising documents 30 minutes. Keep a 15-minute buffer. Do not shorten any duration. Documents can be postponed. Show the calculation and state explicitly what does not fit."
  },
  "ki-alltag-3": {
    "title": "Understand rather than just read",
    "prompt": "Use a fictional price of 50 euros to explain a ten-percent discount. Show the discount amount and remaining price separately. Then give a new exercise using 30 euros without immediately giving its solution. Use simple language."
  },
  "ki-alltag-4": {
    "title": "Keep missing details visible",
    "prompt": "Organise these fictional notes in a table with task, person and deadline: “Lina will bring paper on Thursday. Omar will ask about a projector; deadline undecided. Drinks unresolved.” Use undecided for missing details. Do not apply Thursday to other tasks. Do not invent responsibilities. Then ask exactly two questions about missing details."
  },
  "ki-alltag-5": {
    "title": "Apply new details precisely",
    "prompt": "Update this fictional task list as a table: Lina brings paper on Thursday; Omar asks about a projector, deadline undecided; drinks, person and deadline undecided. New detail: Nora takes care of drinks, deadline still undecided. Change only the supported responsibility. Then briefly list what changed. Do not apply Thursday to other tasks."
  },
  "ki-chancen-1": {
    "title": "Make a broad idea concrete",
    "prompt": "Help me refine a small project idea. My experience: [experience]. Audience: [people]. Observed problem: [specific process]. Develop three small example outputs I can test using fictional data. Separate known observations from assumptions and invent no demand or revenue data."
  },
  "ki-chancen-2": {
    "title": "Define an observable test criterion",
    "prompt": "Develop a small user test for a fictional task overview. The participant should find three open tasks and recognise a missing responsibility. Output the test instruction, observation sheet and three limits on the conclusions. Invent no results."
  },
  "ki-chancen-3": {
    "title": "Turn feedback into a next step",
    "prompt": "Evaluate this fictional feedback: A overlooks the undecided field. B understands it but cannot find the date. C completes the task without asking questions. Separate observations from possible causes. Suggest one small change and a concrete follow-up test. Do not generalise beyond these three trials."
  },
  "ki-chancen-4": {
    "title": "Run a test without assuming success",
    "prompt": "Develop a small practical example from these fictional club notes: “Alex checks the flyer by Monday. Room unresolved. Sam asks about chairs by Wednesday.” Create a task overview, mark missing details as undecided and write a test instruction with an observable success criterion. Add a blank observation sheet with fields for task found, missing responsibility recognised, questions and duration. Invent no results, demand or revenue."
  },
  "ki-chancen-5": {
    "title": "Test one change with the same task",
    "prompt": "Plan a follow-up test for a fictional task overview. First-test observation: one person overlooked a missing responsibility. Only change: label the field “Person: still undecided”. Keep the test task: find three tasks and the missing responsibility. Create a blank before/after sheet for tasks found, missing responsibility recognised, questions and duration. Mention possible familiarity effects. Invent no results or commercial success."
  }
};
(function(){
const uiText = window.KI_START_PLAYGROUND?.text || (value => value);

const id=new URLSearchParams(location.search).get("lektion");
if(!id)return;
const input=document.getElementById("practice-input");
const feedback=document.getElementById("practice-feedback");
if(!input||!feedback)return;
const item=Object.prototype.hasOwnProperty.call(window.KI_START_LESSON_PROMPTS,id)?window.KI_START_LESSON_PROMPTS[id]:null;
if(!item){feedback.textContent=uiText("Diese Lernübung wurde nicht gefunden. Wähle eine Vorlage oder schreibe einen eigenen Prompt.");return;}
input.value=item.prompt;
feedback.textContent=uiText("Lernübung übernommen: „")+item.title+uiText("“. Passe den Arbeitsauftrag an und prüfe deinen Prompt.");
})();


