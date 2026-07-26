import type { PageCategory } from "../types";

const QUESTIONS: Record<PageCategory, string[]> = {
  "Social Media": [
    "How can your words here bring benefit rather than harm?",
    "Would you be comfortable being remembered for what you share here?",
    "Is there a kind or truthful contribution you can make before you leave?"
  ],
  "Entertainment": [
    "Is this helping you rest with balance, or taking more time than you intended?",
    "What responsibility deserves your attention after this break?",
    "Can you enjoy this without losing sight of your time and priorities?"
  ],
  "Shopping": [
    "Is this something you need, or something you only want in this moment?",
    "Would gratitude and contentment change this purchase?",
    "Could some of this money be used in a more beneficial way?"
  ],
  "Education": [
    "How can what you learn here benefit your deen and the people around you?",
    "What is one useful idea from this page that you can put into practice?",
    "Are you learning with a clear and sincere intention?"
  ],
  "Finance": [
    "Does this decision reflect honesty, fairness, and responsible stewardship?",
    "How can your resources benefit others as well as yourself?",
    "Are you making this choice carefully rather than impulsively?"
  ],
  "Gaming": [
    "Are you playing with patience and treating other players well?",
    "Is this still a balanced break, or has it taken more time than intended?",
    "How will you respond if the game makes you frustrated?"
  ],
  "News": [
    "Have you verified this before believing or sharing it?",
    "Is reading more helping you understand, or only increasing anxiety?",
    "How can you respond to this information with justice and restraint?"
  ],
  "Productivity": [
    "Think about what you have done today that was genuinely productive.",
    "Are you working on what matters most, or only what feels urgent?",
    "How can this work be guided by a sincere intention?"
  ],
  "Other": [
    "How can this site be used to help further your deen or character?",
    "Is this page helping you use your time with purpose?",
    "What beneficial action can you take after leaving this page?"
  ]
};

export function selectReflectionQuestion(category: PageCategory, seed = location.hostname): string {
  const questions = QUESTIONS[category];
  let hash = 0;
  for (const character of seed) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return questions[Math.abs(hash) % questions.length];
}
