"use strict";
(function () {
  const ui = window.KI_START_PLAYGROUND;
  if (!ui || !ui.english) return;
  // Heuristics describe wording only. They do not verify facts or grade answers.
  ui.analyse = value => {
    const profiles = [
      { pattern: /\b(email|e-mail|letter|message|cancellation)\b/i, name: "Message", context: /\bto\s+\S+|recipient|customer|colleague|manager/i, question: "Who is the recipient, what should the message achieve and which facts must it include?", format: "Use a subject line and a short message.", quality: "Do not invent names, dates or reasons; mark missing details." },
      { pattern: /\b(compar\w*|buy\w*|product\w*|offer\w*)\b/i, name: "Comparison or offer", context: /budget|euros?|€|criteria|price|between/i, question: "Which options, budget and decision criteria are relevant?", format: "Use a table with criteria, advantages, disadvantages and open questions.", quality: "Separate supported features from assumptions and do not invent prices." },
      { pattern: /\b(learn\w*|explain\w*|exercise\w*|math\w*|percent\w*)\b/i, name: "Learning and explaining", context: /beginner|advanced|prior knowledge|grade|student|children/i, question: "What prior knowledge is available, and what should the explanation help you understand?", format: "Explain step by step with an example and a short comprehension question.", quality: "Match the vocabulary to prior knowledge and explain new technical terms." },
      { pattern: /\b(code|program\w*|script\w*|python|javascript|html|powershell|error\w*)\b/i, name: "Technical task", context: /python|javascript|powershell|html|version|windows|linux/i, question: "Which language, environment, inputs and expected outputs belong to the task?", format: "Show the code and briefly explain how to run and check it.", quality: "State assumptions and handle error cases; do not use real credentials." },
      { pattern: /\b(plan\w*|week\w*|trip\w*|train\w*|holiday\w*)\b/i, name: "Planning", context: /\d+\s*(days?|weeks?|hours?|minutes?|euros?)|budget|period|from .+ to/i, question: "What goal, time period and time or budget limits apply?", format: "Structure the plan into steps with durations and required resources.", quality: "Include buffer time and mark prerequisites that remain undecided." },
      { pattern: /\b(summari[sz]\w*|text\w*|article\w*)\b/i, name: "Text editing", context: /text\s*:|article\s*:|source\s*:|following/i, question: "Which source text and key points should be considered?", format: "Give the key points as short bullet points.", quality: "Stay within the source text and add no new facts." },
      { pattern: /\b(image\w*|photo\w*|logo\w*|illustration\w*)\b/i, name: "Image idea", context: /style|colou?r|light|format|background|subject/i, question: "Which subject, style, colours and intended use do you want?", format: "Describe the subject, composition, lighting and desired aspect ratio.", quality: "Keep the main subject clear and avoid contradictory style instructions." }
    ];
    const p = profiles.find(p => p.pattern.test(value)) || { name: "General task", context: /audience|context|background|beginner|recipient/i, question: "What specific result do you need, and in what context?", format: "Choose a suitable output format and length.", quality: "Mark missing information and ask follow-up questions if needed." };
    const task = value.match(/\b(write|create|explain|compare|analyse|analyze|plan|summarise|summarize|check|develop|simplify|translate|draw|generate|calculate|organise|organize|revise|sort|draft)\b[^.!?\n]*/i);
    const format = value.match(/\b(table|list|bullet points?|paragraphs?|outline|json|subject line|\d+\s*(?:words?|sentences?|lines?|points?))\b/i);
    const limit = value.match(/\b(maximum|minimum|at most|at least|no more than|without|no|only|friendly|factual|formal|informal)\b[^.!?\n]*/i);
    const quote = text => '“' + text.slice(0,160) + (text.length>160?'…':'') + '”';
    const strengths=[], hints=[], additions=[];
    if(task) strengths.push("Your instruction "+quote(task[0])+" gives a direction.");
    else { hints.push("A clear instruction is missing in "+quote(value)+". "+p.question); additions.push("My specific task: [desired result]."); }
    if(p.context.test(value)) strengths.push("Your prompt already includes context for “"+p.name+"”.");
    else { hints.push(p.question); additions.push("Context and audience: [add relevant details]."); }
    if(format) strengths.push("The format is already limited by "+quote(format[0])+".");
    else { hints.push("For “"+p.name+"”, you could use: "+p.format); additions.push(p.format); }
    if(limit) strengths.push("Your requirement "+quote(limit[0])+" limits the result.");
    else { hints.push(p.quality); additions.push(p.quality); }
    const placeholders=[...new Set([...value.matchAll(/\[[^\]\n]+\]/g)].map(m=>m[0]))];
    if(placeholders.length) hints.unshift("Fill in these placeholders: "+placeholders.join(", ")+".");
    if(value.length<35) hints.push("The input is very short. Add a concrete occasion or example to reduce guesswork.");
    if(/\b(short|brief|concise)\b/i.test(value)&&/\b(detailed|comprehensive)\b/i.test(value)) hints.unshift("You request both a short and a detailed response. Specify which part should be short and which detailed.");
    if(!hints.length) hints.push("Your prompt already includes a task, context, format and limits. Next, check that all necessary source information is included. "+p.quality);
    return {category:p.name,strengths,hints,revised:additions.length?value+"\n\n"+additions.join("\n"):value,hasAdditions:additions.length>0};
  };
})();
