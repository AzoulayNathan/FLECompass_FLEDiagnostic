// FLE Compass — Questions motivation, objectifs, intérêts et contexte parent
// Ces questions ne sont pas scorées comme bonnes/mauvaises.
// Elles alimentent : teacher_method, learner_report, four_week_plan, activity_personalization.

export const MOTIVATION_QUESTIONS = [
  // ═══════ ENFANT ═══════
  {
    id: "mot_c_01", section_key: "learner_motivation",
    question_text: "Qu'est-ce que tu aimerais réussir à faire en français ?",
    respondent_type: "learner", profile_visibility: "child", mode_visibility: "all",
    answer_type: "single_choice",
    options: ["parler avec un camarade", "comprendre le professeur", "répondre en classe", "lire une petite histoire", "écrire une phrase", "parler avec ma famille", "autre"],
    purpose: "goal / motivation", output_usage: ["first_lesson_design", "learner_report", "four_week_plan"],
    order_index: 1,
  },
  {
    id: "mot_c_02", section_key: "learner_motivation",
    question_text: "Quand tu apprends le français, qu'est-ce qui t'aide le plus ?",
    respondent_type: "learner", profile_visibility: "child", mode_visibility: "all",
    answer_type: "single_choice",
    options: ["voir un exemple", "répéter une phrase", "choisir une image", "écrire", "parler avec quelqu'un", "écouter plusieurs fois", "je ne sais pas"],
    purpose: "learning_strategy", output_usage: ["teacher_method", "four_week_plan"],
    order_index: 2,
  },
  {
    id: "mot_c_03", section_key: "learner_motivation",
    question_text: "Quels sujets rendent le français plus intéressant pour toi ?",
    respondent_type: "learner", profile_visibility: "child", mode_visibility: "all",
    answer_type: "multiple_choice",
    options: ["animaux", "sport", "musique", "jeux", "histoires", "école", "famille", "nourriture", "dessins / images", "autre"],
    purpose: "theme_personalization", output_usage: ["activity_personalization", "four_week_plan"],
    order_index: 3,
  },
  {
    id: "mot_c_04", section_key: "learner_motivation",
    question_text: "Quand une question est difficile, que fais-tu le plus souvent ?",
    respondent_type: "learner", profile_visibility: "child", mode_visibility: "all",
    answer_type: "single_choice",
    options: ["j'essaie quand même", "je demande de l'aide", "je regarde l'exemple", "je réponds dans une autre langue", "je m'arrête", "je ne sais pas"],
    purpose: "confidence / emotional_block", output_usage: ["teacher_method"],
    order_index: 4,
  },

  // ═══════ ADOLESCENT ═══════
  {
    id: "mot_t_01", section_key: "learner_motivation",
    question_text: "Qu'est-ce que tu aimerais réussir à faire en français dans la vraie vie ?",
    respondent_type: "learner", profile_visibility: "teen", mode_visibility: "all",
    answer_type: "single_choice",
    options: ["parler plus naturellement", "comprendre les cours", "participer à une conversation", "écrire mieux", "réussir un examen", "vivre ou étudier dans un pays francophone", "me sentir moins bloqué", "autre"],
    purpose: "goal / motivation", output_usage: ["first_lesson_design", "learner_report", "four_week_plan"],
    order_index: 1,
  },
  {
    id: "mot_t_02", section_key: "learner_motivation",
    question_text: "Quelle situation te donnerait vraiment l'impression d'avoir progressé ?",
    respondent_type: "learner", profile_visibility: "teen", mode_visibility: "standard,complete",
    answer_type: "short_text",
    purpose: "success_indicator", output_usage: ["learner_report", "four_week_plan"],
    order_index: 2,
  },
  {
    id: "mot_t_03", section_key: "learner_motivation",
    question_text: "Quand tu imagines ton futur, le français pourrait te servir à quoi ?",
    respondent_type: "learner", profile_visibility: "teen", mode_visibility: "standard,complete",
    answer_type: "single_choice",
    options: ["études", "travail", "voyage", "relations sociales", "culture / musique / films", "famille", "projet personnel", "je ne sais pas encore"],
    purpose: "long_term_motivation", output_usage: ["learner_report", "teacher_method"],
    order_index: 3,
  },
  {
    id: "mot_t_04", section_key: "learner_motivation",
    question_text: "Qu'est-ce qui te bloque le plus aujourd'hui ?",
    respondent_type: "learner", profile_visibility: "teen", mode_visibility: "all",
    answer_type: "single_choice",
    options: ["peur de parler", "manque de vocabulaire", "grammaire", "comprendre les autres", "écrire", "prononciation", "manque de méthode", "manque de motivation", "je ne sais pas"],
    purpose: "blockage / priority", output_usage: ["teacher_method", "first_lesson_design"],
    order_index: 4,
  },
  {
    id: "mot_t_05", section_key: "learner_motivation",
    question_text: "Quels sujets rendraient les exercices plus utiles ou plus intéressants pour toi ?",
    respondent_type: "learner", profile_visibility: "teen", mode_visibility: "all",
    answer_type: "multiple_choice",
    options: ["école", "sport", "musique", "séries / films", "voyage", "jeux", "réseaux sociaux", "travail / futur métier", "culture", "actualité", "autre"],
    purpose: "theme_personalization", output_usage: ["activity_personalization", "four_week_plan"],
    order_index: 5,
  },
  {
    id: "mot_t_06", section_key: "learner_motivation",
    question_text: "Comment préfères-tu travailler quand une notion est difficile ?",
    respondent_type: "learner", profile_visibility: "teen", mode_visibility: "standard,complete",
    answer_type: "single_choice",
    options: ["voir un exemple puis essayer", "comprendre la règle d'abord", "répéter plusieurs phrases", "parler avec quelqu'un", "écrire pour mémoriser", "corriger mes erreurs", "travailler avec des images ou situations", "je ne sais pas"],
    purpose: "learning_strategy", output_usage: ["teacher_method", "four_week_plan"],
    order_index: 6,
  },

  // ═══════ ADULTE ═══════
  {
    id: "mot_a_01", section_key: "learner_motivation",
    question_text: "Dans quelle situation avez-vous le plus besoin du français aujourd'hui ?",
    respondent_type: "learner", profile_visibility: "adult", mode_visibility: "all",
    answer_type: "single_choice",
    options: ["travail", "vie quotidienne", "études", "démarches administratives", "famille", "conversation", "examen", "voyage", "intégration dans un pays francophone", "autre"],
    purpose: "goal / context", output_usage: ["first_lesson_design", "learner_report", "four_week_plan"],
    order_index: 1,
  },
  {
    id: "mot_a_02", section_key: "learner_motivation",
    question_text: "Quelle réussite concrète vous ferait dire : « je progresse vraiment » ?",
    respondent_type: "learner", profile_visibility: "adult", mode_visibility: "standard,complete",
    answer_type: "short_text",
    purpose: "success_indicator", output_usage: ["learner_report", "first_lesson_design"],
    order_index: 2,
  },
  {
    id: "mot_a_03", section_key: "learner_motivation",
    question_text: "Qu'est-ce qui vous limite le plus actuellement ?",
    respondent_type: "learner", profile_visibility: "adult", mode_visibility: "all",
    answer_type: "single_choice",
    options: ["parler spontanément", "comprendre les autres", "manquer de vocabulaire", "construire des phrases", "écrire correctement", "prononcer", "peur de faire des erreurs", "manque de temps", "manque de méthode"],
    purpose: "blockage / priority", output_usage: ["teacher_method", "first_lesson_design"],
    order_index: 3,
  },
  {
    id: "mot_a_04", section_key: "learner_motivation",
    question_text: "Pourquoi voulez-vous améliorer votre français maintenant ?",
    respondent_type: "learner", profile_visibility: "adult", mode_visibility: "standard,complete",
    answer_type: "single_choice",
    options: ["besoin urgent", "projet professionnel", "projet d'études", "vie quotidienne", "confiance personnelle", "intégration", "relation familiale ou sociale", "plaisir culturel", "autre"],
    purpose: "motivation / urgency", output_usage: ["learner_report", "teacher_method"],
    order_index: 4,
  },
  {
    id: "mot_a_05", section_key: "learner_motivation",
    question_text: "Quels thèmes ou situations doivent être prioritaires dans les exercices ?",
    respondent_type: "learner", profile_visibility: "adult", mode_visibility: "all",
    answer_type: "multiple_choice",
    options: ["travail", "entretien", "téléphone", "email", "courses", "transport", "santé", "logement", "école des enfants", "conversation sociale", "culture", "autre"],
    purpose: "theme_personalization", output_usage: ["activity_personalization", "four_week_plan"],
    order_index: 5,
  },
  {
    id: "mot_a_06", section_key: "learner_motivation",
    question_text: "Quelle méthode vous semble la plus efficace pour vous ?",
    respondent_type: "learner", profile_visibility: "adult", mode_visibility: "standard,complete",
    answer_type: "single_choice",
    options: ["pratiquer des dialogues", "revoir les bases clairement", "corriger mes erreurs", "écouter et répéter", "lire des textes courts", "écrire régulièrement", "apprendre par situations", "travailler avec un plan structuré"],
    purpose: "learning_strategy", output_usage: ["teacher_method", "four_week_plan"],
    order_index: 6,
  },

  // ═══════ PARENT ═══════
  {
    id: "mot_p_01", section_key: "parent_context",
    question_text: "Dans quelles situations l'apprenant a-t-il le plus besoin du français ?",
    respondent_type: "parent", profile_visibility: "all", mode_visibility: "all",
    answer_type: "multiple_choice",
    options: ["école", "devoirs", "relation avec les camarades", "relation avec les adultes", "vie quotidienne", "examen", "intégration", "famille", "autre"],
    purpose: "context / goal", output_usage: ["teacher_method", "parent_advice", "four_week_plan"],
    order_index: 1,
  },
  {
    id: "mot_p_02", section_key: "parent_context",
    question_text: "Qu'aimeriez-vous qu'il puisse réussir à faire dans les prochaines semaines ?",
    respondent_type: "parent", profile_visibility: "all", mode_visibility: "all",
    answer_type: "short_text",
    purpose: "parent_expectation / planning", output_usage: ["teacher_method", "parent_advice"],
    order_index: 2,
  },
  {
    id: "mot_p_03", section_key: "parent_context",
    question_text: "Qu'observez-vous lorsqu'il doit parler ou comprendre le français ?",
    respondent_type: "parent", profile_visibility: "all", mode_visibility: "all",
    answer_type: "single_choice",
    options: ["il essaie même avec des erreurs", "il se bloque", "il comprend mais répond peu", "il répond dans une autre langue", "il demande souvent de l'aide", "il évite la situation", "difficile à observer"],
    purpose: "observation / confidence / emotional_block", output_usage: ["teacher_method", "parent_advice", "reliability"],
    order_index: 3,
  },
  {
    id: "mot_p_04", section_key: "parent_context",
    question_text: "Quels sujets ou situations semblent le motiver davantage ?",
    respondent_type: "parent", profile_visibility: "all", mode_visibility: "all",
    answer_type: "multiple_choice",
    options: ["école", "sport", "musique", "jeux", "histoires", "famille", "amis", "projets futurs", "culture", "autre"],
    purpose: "theme_personalization", output_usage: ["activity_personalization", "parent_advice"],
    order_index: 4,
  },
  {
    id: "mot_p_05", section_key: "parent_context",
    question_text: "Y a-t-il une information importante que le professeur devrait connaître ?",
    help_text: "Évitez les informations sensibles non nécessaires. Décrivez seulement ce qui peut aider l'apprentissage.",
    respondent_type: "parent", profile_visibility: "all", mode_visibility: "standard,complete",
    answer_type: "long_text",
    required_level: "optional",
    purpose: "teacher_context", output_usage: ["teacher_method"],
    order_index: 5,
  },
];

export function getMotivationQuestions(profileType, respondentType, mode) {
  return MOTIVATION_QUESTIONS.filter(q => {
    if (q.respondent_type !== respondentType) return false;
    const pv = q.profile_visibility;
    if (pv !== "all" && pv !== profileType) return false;
    const mv = q.mode_visibility;
    if (mv !== "all" && !mv.includes(mode)) return false;
    return true;
  });
}