"use strict";
window.KI_START_KNOWLEDGE_TESTS=[
  {
    "title": "Getting started: clear instructions",
    "intro": "Write complete instructions and follow up on missing details.",
    "questions": [
      {
        "text": "You want to write an invitation, but the time and meeting point are missing. What should you do?",
        "options": [
          "Ask the AI to invent suitable details.",
          "Ask for the time and meeting point before finalising the invitation.",
          "Use the first invitation without checking it."
        ],
        "explanation": "Follow-up questions fill the specific gaps. A convincing draft does not make invented details correct.",
        "answer": 1,
        "chapter": "einstieg-en.html#kapitel-5"
      },
      {
        "text": "The playground does not use conversation history. Which follow-up instruction works on its own?",
        "options": [
          "Write an invitation to Ben for Saturday at 3 pm at the city park entrance; ask whether he can come, using no more than 50 words.",
          "Use the new time now.",
          "Same as before, but friendlier."
        ],
        "explanation": "The complete instruction repeats the necessary facts and limits. The other versions rely on a conversation history that is not available.",
        "answer": 0,
        "chapter": "einstieg-en.html#kapitel-6"
      },
      {
        "text": "A draft contains a reason for cancelling that was never provided. What should you improve first?",
        "options": [
          "Add more polite wording.",
          "Shorten the text but keep the reason.",
          "Remove the invented reason and check the facts again."
        ],
        "explanation": "Correct factual errors before working on style. Brevity and politeness cannot replace evidence.",
        "answer": 2,
        "chapter": "einstieg-en.html#kapitel-3"
      }
    ],
    "id": "einstieg"
  },
  {
    "title": "Foundations: check claims",
    "intro": "Distinguish supported facts, deductions and unsupported claims.",
    "questions": [
      {
        "text": "The source says: course starts at 2 pm, lasts two hours, fee undecided. What can you deduce?",
        "options": [
          "The course is free.",
          "The course ends at 4 pm; the fee remains undecided.",
          "The course costs 25 euros."
        ],
        "explanation": "2 pm plus two hours is 4 pm. There is no information about the fee; undecided does not mean free.",
        "answer": 1,
        "chapter": "ki-grundlagen-en.html#kapitel-5"
      },
      {
        "text": "Three notebooks cost 4 euros each and two pens cost 3 euros each. Which check is correct?",
        "options": [
          "12 + 6 = 18 euros; calculate it independently.",
          "The AI says 21 euros, so that must be correct.",
          "Only ask the same AI whether it is sure."
        ],
        "explanation": "The subtotals are 12 and 6 euros, totalling 18 euros. Confirmation by the same system is not an independent calculation check.",
        "answer": 0,
        "chapter": "ki-grundlagen-en.html#kapitel-6"
      },
      {
        "text": "An answer includes a convincing quotation without a source. What is the appropriate next step?",
        "options": [
          "Use it because it sounds plausible.",
          "Ask the AI to make the quotation sound better.",
          "Find a verifiable original source and compare the exact wording."
        ],
        "explanation": "A supposed quotation needs verifiable evidence. If you cannot find it, the attribution remains unconfirmed.",
        "answer": 2,
        "chapter": "ki-grundlagen-en.html#kapitel-4"
      }
    ],
    "id": "ki-grundlagen"
  },
  {
    "title": "Tools: compare fairly",
    "intro": "Evaluate tools using comparable tasks and clearly recorded observations.",
    "questions": [
      {
        "text": "How can you make a second tool comparison fair?",
        "options": [
          "Give A easy notes and B difficult notes.",
          "Give both the same notes, instructions and criteria defined in advance.",
          "Keep only the better attempt."
        ],
        "explanation": "The same source data and criteria make observations more comparable. Unfavourable results belong in the record too.",
        "answer": 1,
        "chapter": "ki-tools-en.html#kapitel-6"
      },
      {
        "text": "A needs 2 minutes to prepare, 1 minute to check and 9 minutes to correct. B needs 3, 2 and 2 minutes. Which statement fits?",
        "options": [
          "A needs 12 minutes and B needs 7; also compare the quality of the data.",
          "A is always better because checking its output takes less time.",
          "B is the best product for every future task."
        ],
        "explanation": "The total times are 12 and 7 minutes. Data quality and other tasks still matter; one attempt does not establish a general ranking.",
        "answer": 0,
        "chapter": "ki-tools-en.html#kapitel-5"
      },
      {
        "text": "The second test has not been carried out yet. What belongs on the test sheet?",
        "options": [
          "A predicted winner.",
          "Estimated times presented as measured values.",
          "Criteria and empty fields for later observations."
        ],
        "explanation": "A planned test has no results yet. Keep criteria and measurement fields separate from data actually collected.",
        "answer": 2,
        "chapter": "ki-tools-en.html#kapitel-6"
      }
    ],
    "id": "ki-tools"
  },
  {
    "title": "Everyday use: preserve details and limits",
    "intro": "Organise notes, make targeted changes and check time limits.",
    "questions": [
      {
        "text": "Lina brings paper on Thursday. Omar asks about a projector, with no deadline given. Which assignment is correct?",
        "options": [
          "Omar automatically has Thursday as his deadline too.",
          "Thursday applies only to Lina; Omar has no confirmed deadline.",
          "Give Omar a deadline of your choice."
        ],
        "explanation": "A deadline belongs to the task it was given for. Do not copy missing details from neighbouring rows.",
        "answer": 1,
        "chapter": "ki-alltag-en.html#kapitel-5"
      },
      {
        "text": "New information: Nora will handle drinks, but no deadline is given. What should you change in the existing list?",
        "options": [
          "Change only the person responsible for drinks to Nora; leave the deadline open.",
          "Assign all tasks to Nora.",
          "Add Thursday as the deadline for drinks."
        ],
        "explanation": "The new message identifies a responsible person, but no deadline. All other details stay unchanged.",
        "answer": 0,
        "chapter": "ki-alltag-en.html#kapitel-6"
      },
      {
        "text": "You have 90 minutes and need a 15-minute buffer. Tasks take 40, 35 and 30 minutes. Which plan fits?",
        "options": [
          "All tasks fit if the AI puts them in a table.",
          "The AI may shorten the durations without a reason.",
          "40 + 35 + 15 = 90; postpone the 30-minute task."
        ],
        "explanation": "After reserving the buffer, 75 minutes remain for work. Two tasks fill that time; all three need 105 minutes before adding a buffer.",
        "answer": 2,
        "chapter": "ki-alltag-en.html#kapitel-2"
      }
    ],
    "id": "ki-alltag"
  },
  {
    "title": "Project ideas: run small, testable trials",
    "intro": "Plan small tests and separate observations from expectations.",
    "questions": [
      {
        "text": "A test participant overlooks the field labelled “open”. What is a useful follow-up test?",
        "options": [
          "Redesign the entire product at once.",
          "Improve only the label and repeat the same test task.",
          "Claim that all users overlook the field."
        ],
        "explanation": "A limited change is easier to examine. Keep the task the same and record whether the difficulty occurs again.",
        "answer": 1,
        "chapter": "ki-chancen-en.html#kapitel-6"
      },
      {
        "text": "What limitation applies when you test again with the same person?",
        "options": [
          "The person already knows the task, which may improve their result.",
          "Repeating the test automatically makes it representative.",
          "A better result proves higher demand."
        ],
        "explanation": "Familiarity can make the task easier. Record this repetition effect and avoid generalising from a few attempts.",
        "answer": 0,
        "chapter": "ki-chancen-en.html#kapitel-6"
      },
      {
        "text": "Three people could use a fictional task overview. What can you safely report?",
        "options": [
          "The project will definitely make a profit.",
          "The entire target audience would buy the product.",
          "The observed results of these three attempts, including their limitations."
        ],
        "explanation": "A small user test produces specific observations. It does not demonstrate general demand or commercial success.",
        "answer": 2,
        "chapter": "ki-chancen-en.html#kapitel-5"
      }
    ],
    "id": "ki-chancen"
  }
];
