// FLE Compass — Moteur de scoring pédagogique v2
// Compatible avec la banque de questions v2 (sections: goal, usage, blockage, oral,
// error_behavior, motivation, learning_style, parent_section, observation_teacher, minitest)

// ─── Correspondances mini-test (réponses correctes) ──────────────────────────
const MINI_TEST_CORRECT = {
  mt_01: "Chat",
  mt_02: "Eau",
  mt_03: "Suis",
  mt_04: "Dix ans",
};

// ─── Niveaux ──────────────────────────────────────────────────────────────────
const LEVELS = ["Pré-A1", "A1.1", "A1", "A1+", "A2-", "A2", "À confirmer"];

function scoreToLevel(score) {
  if (!score && score !== 0) return "À confirmer";
  if (score <= 0) return "À confirmer";
  if (score < 25) return "Pré-A1";
  if (score < 40) return "A1.1";
  if (score < 60) return "A1";
  if (score < 75) return "A1+";
  if (score < 90) return "A2-";
  return "A2";
}

// ─── Parsing des réponses par section ────────────────────────────────────────
function parseResponses(responses) {
  const bySection = {};
  for (const r of responses) {
    if (!bySection[r.section_key]) bySection[r.section_key] = {};
    bySection[r.section_key][r.question_key] = r.response_value || r.response_text || "";
  }
  return bySection;
}

function tryParseArray(val) {
  if (!val) return [];
  try { return JSON.parse(val); } catch { return val ? [val] : []; }
}

// ─── Scoring mini-test ────────────────────────────────────────────────────────
function scoreMiniTest(sectionData) {
  if (!sectionData) return { score: 0, total: 0, pct: 0, detail: {}, hasProduction: false };
  const detail = {};
  let score = 0;
  let total = 0;
  for (const [qId, correct] of Object.entries(MINI_TEST_CORRECT)) {
    const answer = sectionData[qId];
    if (!answer) continue;
    total++;
    const pts = answer === correct ? 4 : 1;
    detail[qId] = pts;
    score += pts;
  }
  const hasProduction = !!(sectionData.mt_05 || sectionData.mt_06 || sectionData.mt_07);
  return {
    score,
    maxScore: total * 4,
    pct: total > 0 ? Math.round((score / (total * 4)) * 100) : 0,
    detail,
    hasProduction,
    productionSample: sectionData.mt_05 || sectionData.mt_06 || sectionData.mt_07 || "",
  };
}

// ─── Analyse orale (section "oral") ──────────────────────────────────────────
// oral_01 = "que fais-tu le plus souvent ?" (single choice)
// oral_02 = "qu'est-ce qui rend difficile ?" (multiple choice)
function analyzeOral(sectionData) {
  if (!sectionData) return { confidence: 50, emotional_block: 30, strategy: 50 };
  let emotional_block = 30;
  let confidence = 60;
  let strategy = 60;

  // oral_01 — comportement oral général
  const oralBehavior = sectionData.oral_01 || "";
  if (oralBehavior === "Je préfère ne pas répondre") { emotional_block += 30; confidence -= 30; }
  else if (oralBehavior === "Je cherche longtemps mes mots") { confidence -= 15; strategy -= 10; }
  else if (oralBehavior === "Je réponds dans une autre langue") { emotional_block += 20; confidence -= 20; strategy -= 10; }
  else if (oralBehavior === "J'essaie même si ce n'est pas parfait") { confidence += 15; strategy += 15; emotional_block -= 10; }
  else if (oralBehavior === "Je réponds avec quelques mots") { confidence += 5; }
  else if (oralBehavior === "Je réponds avec une phrase préparée") { confidence += 10; }
  else if (oralBehavior === "Je demande de l'aide") { strategy += 10; emotional_block += 10; }

  // oral_02 — blocages multiples
  const blockers = tryParseArray(sectionData.oral_02);
  if (blockers.includes("Peur de se tromper")) { emotional_block += 25; confidence -= 20; }
  if (blockers.includes("Trouver les mots")) { confidence -= 10; strategy -= 10; }
  if (blockers.includes("Construire une phrase")) { confidence -= 15; }
  if (blockers.includes("Prononcer")) { emotional_block += 10; }
  if (blockers.includes("Répondre assez vite")) { emotional_block += 15; confidence -= 10; }
  if (blockers.includes("Comprendre la question")) { confidence -= 20; }

  return {
    confidence: Math.max(0, Math.min(100, confidence)),
    emotional_block: Math.max(0, Math.min(100, emotional_block)),
    strategy: Math.max(0, Math.min(100, strategy)),
    oralBehavior,
    blockers,
  };
}

// ─── Analyse rapport à l'erreur ───────────────────────────────────────────────
// err_01 = learner's self-reported error reaction
function analyzeErrorBehavior(sectionData) {
  if (!sectionData) return { correction_tolerance: 50, block_on_error: false };
  const reaction = sectionData.err_01 || "";
  let correction_tolerance = 50;
  let block_on_error = false;

  if (reaction === "Je me bloque") { correction_tolerance = 15; block_on_error = true; }
  else if (reaction === "J'évite de recommencer") { correction_tolerance = 20; block_on_error = true; }
  else if (reaction === "Je passe à une autre langue") { correction_tolerance = 25; }
  else if (reaction === "Je continue quand même") { correction_tolerance = 75; }
  else if (reaction === "Je corrige si on m'aide") { correction_tolerance = 65; }
  else if (reaction === "Je minimise / je ris") { correction_tolerance = 60; }

  return { correction_tolerance, block_on_error, reaction };
}

// ─── Analyse du contexte / usage ─────────────────────────────────────────────
// usage_01 = situations d'usage (multiple choice)
// usage_02 = fréquence d'exposition (single choice)
function analyzeUsage(usageSectionData, goalSectionData, diagnostic) {
  let exposure = 40;
  let autonomy = 50;

  const freqMap = {
    "Tous les jours": 85,
    "Plusieurs fois par semaine": 65,
    "Chaque semaine": 50,
    "Moins d'une fois par semaine": 30,
    "Presque jamais": 15,
    "Difficile à dire": 35,
  };
  const freq = usageSectionData?.usage_02 || "";
  if (freqMap[freq]) exposure = freqMap[freq];

  if (diagnostic?.diagnostic_mode === "complete") autonomy += 15;
  if (diagnostic?.learner_profile_type === "adult") autonomy += 20;
  if (diagnostic?.learner_profile_type === "child") autonomy -= 15;

  const situations = tryParseArray(usageSectionData?.usage_01 || "");
  const goal = goalSectionData?.goal_01 || goalSectionData?.goal_02 || goalSectionData?.goal_03 || "";

  return {
    exposure,
    autonomy: Math.max(0, Math.min(100, autonomy)),
    frequency_label: freq,
    usage_situations: situations,
    primary_goal: goal,
  };
}

// ─── Analyse observation professeur ──────────────────────────────────────────
// obs_01 = impression générale
// obs_02 = compétence prioritaire
// obs_03 = type de correction adapté
// obs_04 = posture pédagogique
// obs_06 = autonomie observée
// obs_08 = fiabilité estimée
// err_02 = comportement face à l'erreur (teacher, dans error_behavior section)
function analyzeTeacherObservation(obsSectionData, errorSectionData) {
  if (!obsSectionData) return { confidence: null, autonomy: null, correction_tolerance: 50, posture: null, priority_skill: null };

  let confidence = null;
  let autonomy = null;
  let correction_tolerance = 50;

  // Impression générale → proxy de confiance
  const impression = obsSectionData.obs_01 || "";
  if (impression === "Profil clair" || impression === "Réponses cohérentes") confidence = 70;
  else if (impression === "Réponses contradictoires") confidence = 35;
  else if (impression === "Besoin d'observation supplémentaire") confidence = 40;

  // Autonomie (obs_06)
  const autoMap = {
    "Travaille seul facilement": 90,
    "Travaille seul avec consignes claires": 65,
    "A besoin d'un accompagnement régulier": 35,
    "A besoin d'un guidage constant": 10,
    "Non observé": null,
  };
  const autoVal = obsSectionData.obs_06;
  if (autoVal && autoMap[autoVal] !== undefined) autonomy = autoMap[autoVal];

  // Comportement face à l'erreur (err_02 dans error_behavior)
  const errorBehavior = errorSectionData?.err_02 || "";
  if (errorBehavior === "Se bloque" || errorBehavior === "Évite la tâche") correction_tolerance = 20;
  else if (errorBehavior === "Essaie de corriger seul") correction_tolerance = 80;
  else if (errorBehavior === "Accepte la correction") correction_tolerance = 70;
  else if (errorBehavior === "Change de langue") correction_tolerance = 35;
  else if (errorBehavior === "Devient silencieux") correction_tolerance = 25;

  return {
    confidence,
    autonomy,
    correction_tolerance,
    posture: obsSectionData.obs_04 || null,
    priority_skill: obsSectionData.obs_02 || null,
    correction_type: obsSectionData.obs_03 || null,
    reliability_label_teacher: obsSectionData.obs_08 || null,
    error_watchlist: tryParseArray(obsSectionData.obs_05 || ""),
    teacher_first_lesson: obsSectionData.obs_07 || null,
  };
}

// ─── Calcul de fiabilité ──────────────────────────────────────────────────────
function computeReliability(responses, diagnostic) {
  let score = 25; // base

  const sectionKeys = [...new Set(responses.map(r => r.section_key))];
  if (sectionKeys.includes("minitest")) score += 20;
  if (sectionKeys.includes("observation_teacher")) score += 20;
  if (sectionKeys.includes("goal")) score += 10;
  if (sectionKeys.includes("oral")) score += 10;
  if (sectionKeys.includes("error_behavior")) score += 5;
  if (sectionKeys.includes("motivation")) score += 5;
  if (sectionKeys.includes("parent_section")) score += 5;

  if (diagnostic?.includes_parent_section && !sectionKeys.includes("parent_section")) score -= 10;
  if (diagnostic?.learner_profile_type === "child" && !sectionKeys.includes("observation_teacher")) score -= 15;
  if (diagnostic?.diagnostic_mode === "complete") score += 5;
  if (diagnostic?.diagnostic_mode === "express") score -= 10;
  if (diagnostic?.teacher_validated) score += 5;

  score = Math.max(10, Math.min(100, score));

  let label;
  if (score >= 80) label = "fiable";
  else if (score >= 60) label = "assez_fiable";
  else if (score >= 40) label = "partiel";
  else label = "a_confirmer";

  return { score, label };
}

// ─── Analyse motivation ───────────────────────────────────────────────────────
function analyzeMotivation(bySection, profileType) {
  const goalSec = bySection.goal || {};
  const motivSec = bySection.motivation || {};
  const blockSec = bySection.blockage || {};
  const parentSec = bySection.parent_section || {};

  // Objectif principal selon le profil
  const primaryGoal = goalSec.goal_01 || goalSec.goal_02 || goalSec.goal_03 || "";
  const successText = goalSec.goal_04 || "";

  // Thèmes motivants
  let themesRaw = motivSec.motiv_01 || motivSec.motiv_02 || motivSec.motiv_04 || "";
  const themes = tryParseArray(themesRaw);

  // Future projection (ado)
  const futureUse = tryParseArray(motivSec.motiv_03 || "");

  // Situation souhaitée (motiv_05)
  const wishSituation = motivSec.motiv_05 || "";

  // Blocage principal
  const mainBlock = blockSec.block_01 || blockSec.block_02 || blockSec.block_03 || "";

  // Observation parent
  const parentObservation = parentSec.par_03 || "";
  const parentExpectation = parentSec.par_02 || "";

  // Angle première séance selon objectif + blocage
  const firstLessonAngle = buildFirstLessonAngle(primaryGoal, mainBlock, profileType);

  // Leviers d'engagement
  const engagementLevers = themes.length > 0 ? themes : (futureUse.length > 0 ? futureUse : ["À préciser lors de la première séance"]);

  const goalClarity = (primaryGoal ? 40 : 0) + (successText ? 30 : 0) + (themes.length > 0 ? 20 : 0) + (wishSituation ? 10 : 0);

  return {
    motivation_profile: primaryGoal || mainBlock || "non défini",
    goal_clarity_score: goalClarity,
    engagement_levers: engagementLevers,
    preferred_themes: themes,
    success_indicator_text: successText || wishSituation || "",
    first_lesson_angle_text: firstLessonAngle,
    parent_support_notes: parentObservation,
    parent_expectation: parentExpectation,
    learner_personal_goal_text: primaryGoal || "",
    main_blockage_text: mainBlock || "",
    wish_situation: wishSituation || "",
  };
}

function buildFirstLessonAngle(goal, block, profileType) {
  const goalLower = (goal || "").toLowerCase();
  const blockLower = (block || "").toLowerCase();

  if (goalLower.includes("répondre en classe") || goalLower.includes("comprendre le professeur") || goalLower.includes("comprendre les cours")) {
    return "Commencer par des réponses courtes de classe : je comprends, je ne comprends pas, pouvez-vous répéter, je pense que…";
  }
  if (goalLower.includes("travail") || goalLower.includes("professionnel")) {
    return "Commencer par des situations professionnelles simples : se présenter, demander une information, expliquer un problème simplement.";
  }
  if (goalLower.includes("conversation") || goalLower.includes("parler avec")) {
    return "Commencer par des échanges simples en situation sociale : saluer, se présenter, poser une question simple, réagir.";
  }
  if (goalLower.includes("intégration") || goalLower.includes("quotidienne") || goalLower.includes("démarches")) {
    return "Commencer par les situations du quotidien les plus urgentes : transport, courses, rendez-vous, demander une information.";
  }
  if (goalLower.includes("examen")) {
    return "Commencer par les types de questions et de consignes les plus fréquents dans l'examen visé.";
  }
  if (blockLower.includes("peur") || blockLower.includes("erreur") || blockLower.includes("bloqué")) {
    return "Installer une routine de réponses préparées pour sécuriser la prise de parole avant de demander une production spontanée.";
  }
  if (blockLower.includes("vocabulaire") || blockLower.includes("mots")) {
    return "Commencer par le lexique fonctionnel lié à la situation principale, avec répétition dans plusieurs contextes courts.";
  }
  if (blockLower.includes("consigne") || blockLower.includes("comprendre")) {
    return "Commencer par les consignes et verbes d'action les plus fréquents, avec la routine : je lis, je reformule, j'agis.";
  }

  if (profileType === "child") return "Commencer par une courte activité concrète et visuelle liée au contexte scolaire ou à un thème motivant.";
  if (profileType === "teen") return "Commencer par une situation courte liée à l'objectif déclaré, avec des phrases modèles utiles.";
  return "Commencer par une tâche courte et concrète directement liée à la situation prioritaire identifiée.";
}

// ─── Détermination du profil pédagogique ─────────────────────────────────────
function determineProfile(scores, motivation) {
  const { miniTest, oral, usage, teacherObs } = scores;
  const oralConf = teacherObs.confidence ?? oral.confidence;
  const autonomy = teacherObs.autonomy ?? usage.autonomy;

  const vocab_pct = miniTest.pct;
  const goal = (motivation.learner_personal_goal_text || "").toLowerCase();
  const block = (motivation.main_blockage_text || "").toLowerCase();

  if (oral.emotional_block > 60 && oralConf < 45) return "oral_a_securiser";
  if (oral.emotional_block > 45 && vocab_pct < 40) return "oral_a_securiser";
  if (usage.exposure > 60 && vocab_pct < 45 && oral.confidence < 50) return "faux_debutant_possible";
  if (vocab_pct > 55 && oral.confidence < 40) return "comprend_produit_peu";
  if (oral.confidence > 65 && vocab_pct < 45) return "expressif_mais_imprecis";
  if (autonomy < 35) return "besoin_de_structure";
  if (block.includes("consigne") || goal.includes("comprendre le professeur") || goal.includes("consigne")) return "priorite_consignes";
  if (vocab_pct < 30) return "vocabulaire_insuffisant";
  if (vocab_pct > 65 && oral.confidence > 55) return "profil_equilibre_debutant";
  return "profil_a_confirmer";
}

// ─── Données des profils pédagogiques ────────────────────────────────────────
const PROFILE_DATA = {
  oral_a_securiser: {
    label: "Oral à sécuriser",
    explanation: "L'apprenant comprend plusieurs éléments mais la prise de parole reste bloquée. La peur de l'erreur semble freiner la production orale. Il est prioritaire de créer des conditions de sécurité avant d'exiger une production spontanée.",
    tags: ["blocage oral", "confiance basse", "production guidée recommandée"],
    teacher_posture: "rassurante et progressive",
    correction_strategy: "Correction différée et ciblée : ne corriger qu'une erreur prioritaire à la fois, après l'échange et non pendant.",
    method: "Commencer par des situations très courtes avec phrases modèles et réponses préparées. L'objectif initial n'est pas de corriger les erreurs, mais d'installer une prise de parole stable. Proposer des réponses à choix, des phrases à compléter, puis des réponses courtes libres. Augmenter l'autonomie progressivement.",
    avoid: [
      "Corriger chaque erreur pendant la prise de parole",
      "Poser des questions trop ouvertes au début",
      "Exiger une production longue ou spontanée trop tôt",
      "Interpréter le silence comme de l'incompréhension",
      "Multiplier les corrections en une seule séance",
    ],
    first_activity: "5 questions fermées avec réponses préparées à l'avance. Objectif : répondre sans changer de langue.",
    activities: ["Répétition de phrases modèles", "Dialogues préparés à l'avance", "Réponses courtes à questions fermées", "Jeu de rôle guidé"],
    next_focus: "Organiser des échanges courts et sécurisés avec phrases modèles. Réduire la pression de correction immédiate.",
  },
  comprend_produit_peu: {
    label: "Comprend mais produit peu",
    explanation: "La compréhension semble supérieure à la production. L'apprenant saisit les échanges mais hésite à s'exprimer spontanément. Les compétences réceptives doivent servir de levier pour déclencher la production.",
    tags: ["compréhension active", "production limitée", "autonomie à développer"],
    teacher_posture: "structurée et progressive",
    correction_strategy: "Correction par reformulation positive : reprendre et reformuler ce que l'apprenant a voulu dire sans le couper.",
    method: "Utiliser les compétences réceptives comme levier. Introduire la production graduellement : phrases à compléter, puis phrases libres courtes. L'objectif est d'activer les connaissances passives vers une production stable et régulière.",
    avoid: [
      "Supposer que la compréhension indique une maîtrise complète",
      "Passer trop vite à des productions longues",
      "Laisser l'apprenant dans un rôle uniquement réceptif",
      "Sous-estimer la production orale sous prétexte qu'il comprend bien",
    ],
    first_activity: "Phrases à compléter à l'oral sur une situation connue. Objectif : produire 5 phrases courtes sans modèle immédiat.",
    activities: ["Compléter des phrases à l'oral", "Répondre à des questions courtes", "Production guidée avec modèles", "Mini-résumés simples"],
    next_focus: "Encourager la production de phrases simples à partir de situations déjà connues de l'apprenant.",
  },
  expressif_mais_imprecis: {
    label: "Expressif mais imprécis",
    explanation: "La fluidité orale est présente, mais les erreurs grammaticales et lexicales sont fréquentes. Le blocage n'est pas la production, mais la précision. Un suivi ciblé des erreurs récurrentes est prioritaire.",
    tags: ["aisance orale", "erreurs récurrentes", "correction ciblée nécessaire"],
    teacher_posture: "structurée et orientée précision",
    correction_strategy: "Sélectionner 2 à 3 erreurs prioritaires récurrentes. Corriger en dehors de l'échange oral. Mettre en place un suivi des erreurs.",
    method: "Préserver la fluidité orale tout en sélectionnant quelques erreurs prioritaires à corriger. Éviter d'interrompre chaque phrase. Mettre en place un suivi des erreurs récurrentes et des exercices courts de consolidation ciblés.",
    avoid: [
      "Corriger trop souvent pendant la prise de parole",
      "Laisser les erreurs récurrentes sans suivi",
      "Proposer des exercices génériques qui ne ciblent pas les vrais points faibles",
    ],
    first_activity: "Identifier les 3 erreurs les plus fréquentes et construire des exercices ciblés de 10 minutes.",
    activities: ["Journal d'erreurs récurrentes", "Exercices courts de grammaire ciblée", "Réécriture de phrases", "Dialogues avec focus sur 1 point précis"],
    next_focus: "Identifier les 3 erreurs les plus fréquentes et construire des exercices ciblés.",
  },
  besoin_de_structure: {
    label: "Besoin de structure",
    explanation: "L'apprenant a besoin d'un cadre clair et prévisible pour progresser. Les consignes doivent être vérifiées, les tâches courtes, et la progression explicite. La variété excessive peut désorienter.",
    tags: ["autonomie faible", "consignes à vérifier", "progression explicite"],
    teacher_posture: "très guidée et explicite",
    correction_strategy: "Correction immédiate légère sur les erreurs structurelles. Reprendre avec un modèle clair.",
    method: "Utiliser une progression très explicite : exemple, répétition, production guidée, puis mini-production autonome. Les consignes doivent être courtes et vérifiées avant chaque tâche. Privilégier la régularité sur la variété.",
    avoid: [
      "Les exercices longs sans exemple préalable",
      "Les consignes multiples en une seule fois",
      "Changer trop fréquemment de méthode ou de format",
      "Interpréter le silence comme une compréhension",
    ],
    first_activity: "Routine courte et prévisible : exemple → répétition → production guidée → mini-production libre.",
    activities: ["Fiches structurées étape par étape", "Routines répétitives", "Mini-tâches quotidiennes", "Vérification systématique des consignes"],
    next_focus: "Établir une routine de travail claire et introduire les structures prioritaires une à la fois.",
  },
  vocabulaire_insuffisant: {
    label: "Vocabulaire fonctionnel insuffisant",
    explanation: "Le vocabulaire de base est trop limité pour permettre une communication efficace. L'enrichissement lexical est la priorité avant tout travail grammatical complexe.",
    tags: ["lexique limité", "vocabulaire fonctionnel prioritaire", "phrases courtes"],
    teacher_posture: "structurée et centrée lexique",
    correction_strategy: "Correction différée. Priorité à l'acquisition lexicale plutôt qu'à la correction grammaticale.",
    method: "Travailler le vocabulaire par situations concrètes et contextes d'usage. Privilégier la répétition espacée et les mots utiles immédiatement. Ne pas surcharger avec trop de mots nouveaux par séance : 5 à 8 mots maximum, bien ancrés.",
    avoid: [
      "Travailler la grammaire avant les mots de base",
      "Introduire trop de vocabulaire nouveau en même temps",
      "Utiliser des textes avec trop de mots inconnus",
    ],
    first_activity: "10 mots fonctionnels liés à la situation principale. Répétition dans 3 contextes différents.",
    activities: ["Lexique par situations (maison, école, travail)", "Phrases utiles mémorisées", "Flashcards de vocabulaire fonctionnel", "Jeux de mots simples"],
    next_focus: "Construire un lexique minimum de 50 mots fonctionnels pour la situation principale.",
  },
  priorite_consignes: {
    label: "Priorité consignes",
    explanation: "La compréhension des consignes semble être un obstacle majeur, en particulier en contexte scolaire. Cela génère des erreurs qui n'ont pas d'origine linguistique mais procédurale.",
    tags: ["consignes à consolider", "contexte scolaire", "compréhension des tâches"],
    teacher_posture: "structurée et centrée consignes",
    correction_strategy: "Vérifier la compréhension de la consigne avant toute correction de contenu.",
    method: "Travailler les verbes de consigne et la reformulation avant les exercices linguistiques complexes. Routine : je lis, je reformule, j'agis. L'apprenant doit apprendre à identifier l'action demandée avant de répondre.",
    avoid: [
      "Supposer que l'erreur vient toujours de la grammaire ou du vocabulaire",
      "Proposer des textes longs sans préparation",
      "Utiliser des consignes implicites ou complexes",
    ],
    first_activity: "Les 10 verbes de consigne les plus fréquents dans le contexte de l'apprenant. Répétition + reformulation.",
    activities: ["Exercices de verbes de consigne", "Reformulation de consignes", "Entraînement à l'identification de la tâche", "Textes courts avec consignes simples"],
    next_focus: "Travailler les 15 verbes de consigne les plus fréquents dans le contexte de l'apprenant.",
  },
  faux_debutant_possible: {
    label: "Faux débutant possible",
    explanation: "L'exposition au français est ancienne, mais la production reste limitée. Les bases sont peut-être là mais non activées. Un bilan rapide des acquis réels permettrait de confirmer et d'éviter de repartir de zéro inutilement.",
    tags: ["exposition ancienne", "compétences passives", "réactivation recommandée"],
    teacher_posture: "orientée réactivation et confirmation",
    correction_strategy: "Identifier d'abord les acquis réels avant de corriger. Ne pas repartir de zéro sans test.",
    method: "Réactiver les connaissances passives avant d'introduire de nouvelles structures. Tester rapidement les acquis réels avec des situations concrètes. Si confirmé : plan rapide de consolidation des bases plutôt que parcours débutant standard.",
    avoid: [
      "Repartir de zéro sans vérifier les acquis réels",
      "Proposer un parcours A1 standard sans adaptation",
      "Négliger la production au profit de la seule révision",
    ],
    first_activity: "Mini-bilan des acquis réels : 5 à 8 situations pour mesurer rapidement ce qui est actif.",
    activities: ["Mini-bilan des acquis", "Réactivation par situations connues", "Production immédiate pour tester les bases", "Identification des lacunes réelles"],
    next_focus: "Confirmer le profil avec un mini-test complémentaire en situation réelle dès la première séance.",
  },
  profil_equilibre_debutant: {
    label: "Profil équilibré débutant",
    explanation: "Les compétences semblent homogènes au niveau débutant sans blocage dominant identifié. La progression peut suivre un parcours A1 classique avec une attention particulière aux premiers blocages qui pourraient apparaître.",
    tags: ["débutant équilibré", "progression classique possible", "pas de blocage dominant"],
    teacher_posture: "structurée et progressive",
    correction_strategy: "Correction ciblée et régulière sur les erreurs récurrentes, sans surcharge.",
    method: "Utiliser une progression A1 classique basée sur les situations de communication. Mélanger oral et écrit, vocabulaire et phrases simples. Surveiller l'apparition d'éventuels blocages lors des premières séances.",
    avoid: [
      "Avancer trop vite en supposant une facilité générale",
      "Négliger l'oral si l'écrit semble plus facile",
      "Sous-estimer les besoins de révision régulière",
    ],
    first_activity: "Une situation de communication complète : se présenter, répondre à 3 questions simples, écrire 2 phrases.",
    activities: ["Situations de communication variées", "Vocabulaire thématique", "Phrases simples à l'oral et à l'écrit", "Exercices de compréhension courte"],
    next_focus: "Tester une situation de communication réelle pour identifier les premiers blocages.",
  },
  profil_a_confirmer: {
    label: "Profil à confirmer",
    explanation: "Les données disponibles ne permettent pas encore de déterminer un profil pédagogique clair. Une observation supplémentaire ou un complément de diagnostic est recommandé avant de fixer un plan précis.",
    tags: ["données insuffisantes", "observation recommandée", "diagnostic à compléter"],
    teacher_posture: "à confirmer après observation",
    correction_strategy: "À définir après la première séance d'observation.",
    method: "Commencer par une observation directe avant de construire un plan. Proposer des tâches variées pour identifier les points forts et les blocages réels. Éviter un plan trop spécifique avant confirmation.",
    avoid: [
      "Construire un plan rigide sans données suffisantes",
      "Supposer le profil sans observation directe",
      "Sauter les étapes d'observation",
    ],
    first_activity: "Tâches d'observation variées : compréhension, production orale, production écrite, réaction à l'erreur.",
    activities: ["Tâches d'observation variées", "Mini-test complémentaire", "Production orale informelle", "Identification des zones d'aisance"],
    next_focus: "Compléter le diagnostic avec les parties manquantes avant de fixer des objectifs précis.",
  },
};

// ─── Génération des priorités ─────────────────────────────────────────────────
function generatePriorities(profile, scores, motivation) {
  const { oral, miniTest, usage, teacherObs } = scores;
  const priorities = [];

  const profileData = PROFILE_DATA[profile];
  if (!profileData) return [];

  if (profile === "oral_a_securiser" || oral.emotional_block > 50) {
    priorities.push({
      title: "Sécuriser la prise de parole",
      reason: "L'apprenant semble comprendre plusieurs éléments simples, mais la production orale reste hésitante. La peur de l'erreur est un frein identifié.",
      actions: ["Utiliser des phrases modèles à répéter", "Poser des questions fermées avec réponses préparées", "Ne pas corriger immédiatement pendant l'échange", "Augmenter progressivement l'autonomie orale"],
      indicator: "L'apprenant peut répondre à 5 questions simples sans changer de langue.",
    });
  }

  if (miniTest.pct < 50 || profile === "vocabulaire_insuffisant") {
    priorities.push({
      title: "Renforcer le vocabulaire fonctionnel",
      reason: "Le lexique disponible semble insuffisant pour les situations de communication prioritaires.",
      actions: ["Travailler 8 à 10 mots par semaine liés à la situation principale", "Utiliser chaque mot dans au moins 2 contextes différents", "Associer mots et situations concrètes"],
      indicator: "L'apprenant reconnaît et utilise les mots les plus fréquents de son contexte.",
    });
  }

  if (profile === "priorite_consignes" || (motivation.learner_personal_goal_text || "").toLowerCase().includes("comprendre")) {
    priorities.push({
      title: "Consolider la compréhension des consignes",
      reason: "La compréhension des instructions semble fragile, ce qui peut générer des erreurs indépendantes de la maîtrise linguistique.",
      actions: ["Travailler les verbes de consigne fréquents", "Entraîner la reformulation avant chaque tâche", "Proposer des textes courts avec actions claires"],
      indicator: "L'apprenant peut reformuler une consigne simple avant de commencer une tâche.",
    });
  }

  if (usage.exposure < 35) {
    priorities.push({
      title: "Augmenter l'exposition au français",
      reason: "L'exposition au français en dehors des cours est faible, ce qui ralentit la consolidation des acquis.",
      actions: ["Proposer des activités courtes à faire seul chaque jour (10 min)", "Recommander des contenus adaptés au niveau", "Créer des rituels de pratique quotidienne"],
      indicator: "L'apprenant pratique le français au moins 10 minutes par jour en dehors des cours.",
    });
  }

  if (profile === "faux_debutant_possible") {
    priorities.push({
      title: "Confirmer les acquis réels",
      reason: "L'exposition est ancienne mais la production reste limitée. Des compétences passives peuvent exister et doivent être testées.",
      actions: ["Tester rapidement les acquis avec des situations concrètes", "Identifier ce qui est actif vs passif", "Construire un plan de réactivation ciblé"],
      indicator: "Un profil précis est établi après le bilan des acquis de la première séance.",
    });
  }

  return priorities.slice(0, 5);
}

// ─── Plan 4 semaines ──────────────────────────────────────────────────────────
function generateFourWeekPlan(profile, scores, diagnostic, motivation) {
  const profileData = PROFILE_DATA[profile] || PROFILE_DATA.profil_a_confirmer;
  const profileType = diagnostic?.learner_profile_type || "adult";
  const goal = motivation.learner_personal_goal_text || "";
  const themes = motivation.preferred_themes || [];
  const themeStr = themes.length > 0 ? `Thème : ${themes.slice(0, 2).join(" / ")}.` : "";

  const context = profileType === "child" ? "courtes, visuelles et concrètes" :
                  profileType === "teen" ? "liées à un objectif personnel et des situations réelles" :
                  "pratiques, autonomes et adaptées aux contraintes de temps";

  return [
    {
      week: 1,
      title: "Démarrer : objectif réel et blocage principal",
      objective: `Produire des réponses courtes dans la situation prioritaire identifiée. ${goal ? `Objectif : ${goal}.` : ""}`,
      activities: `${profileData.first_activity} ${themeStr} Activités ${context}.`,
      monitor: "Blocage oral, vocabulaire manquant, réaction à l'erreur.",
      mini_eval: "Répondre à 5 situations simples sans changer de langue.",
      expected_progress: "L'apprenant utilise quelques structures utiles de manière stable.",
    },
    {
      week: 2,
      title: "Renforcer : structures et vocabulaire utiles",
      objective: "Utiliser les structures de la semaine 1 avec plus de régularité. Élargir le lexique fonctionnel.",
      activities: `${profileData.activities.slice(0, 2).join(", ")}. Répétition des acquis de semaine 1. ${themeStr}`,
      monitor: "Erreurs récurrentes identifiées en semaine 1, demandes de répétition.",
      mini_eval: "Réutiliser les structures de semaine 1 dans un contexte légèrement différent.",
      expected_progress: "L'apprenant réutilise spontanément 3 à 5 structures acquises.",
    },
    {
      week: 3,
      title: "Produire : moins dépendant du modèle",
      objective: "Produire des réponses sans modèle immédiat dans des situations connues.",
      activities: "Production semi-libre à partir de situations déjà travaillées. Dialogue guidé. Mini-production écrite ou orale courte.",
      monitor: "Erreurs récurrentes des semaines 1 et 2. Réaction à la demande de production autonome.",
      mini_eval: "Produire 5 phrases ou réponses liées à l'objectif principal sans aide immédiate.",
      expected_progress: "L'apprenant produit de courtes réponses sans modèle direct.",
    },
    {
      week: 4,
      title: "Consolider et réévaluer",
      objective: "Vérifier les progrès, ajuster le plan, préparer la suite.",
      activities: "Mini-bilan oral ou écrit sur les situations travaillées. Révision des priorités initiales. Fixation d'un nouvel objectif.",
      monitor: "Évolutions sur les priorités de la semaine 1. Nouveaux blocages éventuels.",
      mini_eval: "Comparaison avec le diagnostic initial sur les critères principaux.",
      expected_progress: "Au moins 2 priorités initiales montrent une amélioration observable.",
    },
  ];
}

// ─── Watchlist erreurs ────────────────────────────────────────────────────────
function generateErrorWatchlist(profile, teacherObsData, oral) {
  const watchlist = [];
  const teacherItems = teacherObsData?.error_watchlist || [];

  if (teacherItems.length > 0) {
    for (const item of teacherItems) {
      watchlist.push({
        name: item,
        type: "observation_professeur",
        why: "Identifié par le professeur lors de l'observation.",
        how_to_note: "Notez uniquement les erreurs répétées, pas les erreurs isolées.",
        when_review: "Semaine 2",
      });
    }
  }

  if (oral.emotional_block > 50) {
    watchlist.push({
      name: "Blocage oral",
      type: "comportement",
      why: "L'apprenant semble comprendre mais évite ou tarde à répondre. Identifier si le blocage vient du vocabulaire, de la peur ou de la compréhension.",
      how_to_note: "Notez les situations déclencheuses : type de question, public, format.",
      when_review: "Dès la première séance",
    });
  }

  if (profile === "vocabulaire_insuffisant" || profile === "priorite_consignes") {
    watchlist.push({
      name: "Vocabulaire manquant",
      type: "lexique",
      why: "Le lexique disponible semble insuffisant pour les situations de communication prioritaires.",
      how_to_note: "Notez les mots manquants en contexte pour les travailler la séance suivante.",
      when_review: "Semaine 1 et 2",
    });
  }

  if (profile === "priorite_consignes") {
    watchlist.push({
      name: "Verbes de consigne",
      type: "consigne",
      why: "Surveiller les verbes de consigne non compris : entourer, compléter, relier, expliquer, choisir.",
      how_to_note: "Notez les verbes déclenchant une hésitation ou une erreur de procédure.",
      when_review: "Semaine 1",
    });
  }

  watchlist.push({
    name: "Recours à la traduction",
    type: "comportement",
    why: "Observer si l'apprenant passe systématiquement par une autre langue avant de répondre. Cela peut indiquer un blocage de production ou un manque de structures actives.",
    how_to_note: "Notez la fréquence et les situations déclencheuses.",
    when_review: "Semaine 2",
  });

  return watchlist.slice(0, 6);
}

// ─── Génération de la synthèse globale ───────────────────────────────────────
function buildGlobalProfileSummary(name, profile, scores, motivation, diagnostic) {
  const profileData = PROFILE_DATA[profile] || PROFILE_DATA.profil_a_confirmer;
  const goal = motivation.learner_personal_goal_text || "";
  const block = motivation.main_blockage_text || "";
  const parentObs = motivation.parent_support_notes || "";

  let summary = `${name} présente un profil "${profileData.label}". `;

  if (goal) summary += `L'objectif déclaré est de ${goal.toLowerCase()}. `;
  if (block) summary += `Le blocage principal identifié est : ${block.toLowerCase()}. `;

  summary += profileData.explanation.split(".")[0] + ". ";

  if (parentObs && (parentObs.includes("comprend mais répond peu") || parentObs.includes("comprend"))) {
    summary += "La compréhension semble supérieure à la production observée. ";
  }

  if (scores.usage.exposure > 65 && scores.miniTest.pct < 45) {
    summary += "L'exposition au français est ancienne : des compétences passives pourraient exister et méritent d'être testées. ";
  }

  summary += `Première action recommandée : ${profileData.next_focus}`;
  return summary;
}

// ─── FONCTION PRINCIPALE ──────────────────────────────────────────────────────
export function calculateDiagnosticResult(responses, diagnostic, learner) {
  const bySection = parseResponses(responses);

  const miniTest = scoreMiniTest(bySection.minitest);
  const oral = analyzeOral(bySection.oral);
  const errorBeh = analyzeErrorBehavior(bySection.error_behavior);
  const usage = analyzeUsage(bySection.usage, bySection.goal, diagnostic);
  const teacherObs = analyzeTeacherObservation(bySection.observation_teacher, bySection.error_behavior);
  const motivation = analyzeMotivation(bySection, diagnostic?.learner_profile_type);

  const scores = { miniTest, oral, errorBeh, usage, teacherObs };

  const oralConf = teacherObs.confidence ?? oral.confidence;
  const autonomy = teacherObs.autonomy ?? usage.autonomy;

  const oral_interaction_pct = Math.round((oral.confidence * 0.6 + (100 - oral.emotional_block) * 0.4));
  const global_pct = Math.round((miniTest.pct * 0.3 + oral_interaction_pct * 0.35 + usage.exposure * 0.15 + (100 - oral.emotional_block) * 0.2));

  const profile = determineProfile(scores, motivation);
  const profileData = PROFILE_DATA[profile] || PROFILE_DATA.profil_a_confirmer;
  const priorities = generatePriorities(profile, scores, motivation);
  const { score: reliabilityScore, label: reliabilityLabel } = computeReliability(responses, diagnostic);
  const fourWeekPlan = generateFourWeekPlan(profile, scores, diagnostic, motivation);
  const errorWatchlist = generateErrorWatchlist(profile, teacherObs, oral);

  const name = learner?.display_name || learner?.first_name || "L'apprenant";
  const globalSummary = buildGlobalProfileSummary(name, profile, scores, motivation, diagnostic);

  return {
    // Niveaux
    global_level_estimate: scoreToLevel(global_pct),
    oral_comprehension_level: scoreToLevel(Math.round(usage.exposure * 0.6 + (100 - oral.emotional_block) * 0.4)),
    written_comprehension_level: scoreToLevel(Math.round(miniTest.pct * 0.8 + usage.exposure * 0.2)),
    oral_interaction_level: scoreToLevel(oral_interaction_pct),
    written_production_level: scoreToLevel(Math.round(miniTest.pct * 0.6 + (100 - oral.emotional_block) * 0.2 + autonomy * 0.2)),
    vocabulary_level: scoreToLevel(miniTest.pct),
    grammar_in_context_level: scoreToLevel(Math.round(miniTest.pct * 0.7 + (100 - oral.emotional_block) * 0.3)),
    instruction_comprehension_level: scoreToLevel(Math.round(miniTest.pct * 0.8 + usage.exposure * 0.2)),

    // Scores pédagogiques
    oral_confidence_score: Math.round(oralConf),
    autonomy_score: Math.round(autonomy),
    learner_strategy_score: Math.round(oral.strategy),
    exposure_score: Math.round(usage.exposure),
    emotional_block_score: Math.round(oral.emotional_block),
    need_for_structure_score: Math.round(100 - autonomy),
    correction_tolerance_score: Math.round(teacherObs.correction_tolerance || errorBeh.correction_tolerance),

    // Profil
    main_profile_type: profile,
    profile_label: profileData.label,
    profile_explanation: profileData.explanation,
    secondary_profile_tags: profileData.tags,
    global_profile_summary: globalSummary,

    // Méthode
    priority_areas: priorities,
    recommended_method_text: profileData.method,
    avoid_list: profileData.avoid,
    recommended_activities: profileData.activities,
    teacher_posture: teacherObs.posture || profileData.teacher_posture,
    correction_strategy: teacherObs.correction_type || profileData.correction_strategy,
    recommended_first_activity: teacherObs.teacher_first_lesson || profileData.first_activity,

    // Plan & séance
    four_week_plan: fourWeekPlan,
    next_session_focus_text: profileData.next_focus,
    error_watchlist: errorWatchlist,

    // Fiabilité
    reliability_score: reliabilityScore,
    reliability_label: reliabilityLabel,

    // Motivation
    motivation_profile: motivation.motivation_profile,
    goal_clarity_score: motivation.goal_clarity_score,
    engagement_levers: motivation.engagement_levers,
    preferred_themes: motivation.preferred_themes,
    success_indicator_text: motivation.success_indicator_text,
    first_lesson_angle_text: motivation.first_lesson_angle_text,
    parent_support_notes: motivation.parent_support_notes,
    learner_personal_goal_text: motivation.learner_personal_goal_text,
    main_blockage_text: motivation.main_blockage_text,

    // Raw pour debug
    _raw: { miniTest, oral, errorBeh, usage, teacherObs, global_pct },
  };
}