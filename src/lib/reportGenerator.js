// FLE Compass — Générateur de rapports pédagogiques
// Produit les textes des rapports professeur, parent et apprenant

const LEVEL_DISCLAIMER = "Ce niveau est une estimation pédagogique, pas une certification officielle.";

function formatDate(date) {
  return new Date(date).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" });
}

function levelBar(level) {
  return level || "À confirmer";
}

// ━━━━━━━━━━━━━━━━━━━━
// RAPPORT PROFESSEUR
// ━━━━━━━━━━━━━━━━━━━━
export function generateTeacherReport(result, diagnostic, learner) {
  const name = learner?.display_name || learner?.first_name || "L'apprenant";
  const profile_label = result.profile_label || "Profil en cours d'analyse";
  const date = formatDate(diagnostic?.created_date || new Date());
  const mode = diagnostic?.diagnostic_mode === "express" ? "Express" : diagnostic?.diagnostic_mode === "standard" ? "Standard" : "Complet";
  const ageGroup = diagnostic?.learner_profile_type === "child" ? "Enfant" : diagnostic?.learner_profile_type === "teen" ? "Adolescent" : "Adulte";
  const priorities = result.priority_areas || [];
  const plan = result.four_week_plan || [];
  const avoid = result.avoid_list || [];

  const sections = {
    header: {
      title: "Rapport professeur",
      learner: name,
      date,
      profile: ageGroup,
      mode: `Diagnostic ${mode}`,
      reliability: result.reliability_label || "a_confirmer",
    },

    synthesis: {
      title: "Synthèse pédagogique",
      text: `${name} présente un profil de type "${profile_label}". ${result.profile_explanation || ""} Le niveau global estimé est ${result.global_level_estimate || "À confirmer"}. ${LEVEL_DISCLAIMER} La fiabilité du diagnostic est évaluée comme : ${formatReliabilityLabel(result.reliability_label)}.`,
    },

    levels: {
      title: "Niveau estimé par dimension",
      disclaimer: LEVEL_DISCLAIMER,
      dimensions: [
        { label: "Niveau global", value: result.global_level_estimate },
        { label: "Compréhension orale", value: result.oral_comprehension_level },
        { label: "Compréhension écrite", value: result.written_comprehension_level },
        { label: "Production écrite", value: result.written_production_level },
        { label: "Interaction orale", value: result.oral_interaction_level },
        { label: "Vocabulaire", value: result.vocabulary_level },
        { label: "Grammaire en contexte", value: result.grammar_in_context_level },
        { label: "Compréhension des consignes", value: result.instruction_comprehension_level },
      ],
    },

    pedagogical_profile: {
      title: "Profil pédagogique",
      main: profile_label,
      explanation: result.profile_explanation || "",
      tags: result.secondary_profile_tags || [],
    },

    strengths: {
      title: "Points forts observés",
      items: buildStrengths(result),
    },

    to_consolidate: {
      title: "Points à consolider",
      items: buildToConsolidate(result),
    },

    priorities: {
      title: "Priorités pédagogiques",
      items: priorities,
    },

    method: {
      title: "Méthode recommandée",
      text: result.recommended_method_text || "À définir après observation complémentaire.",
    },

    avoid: {
      title: "Ce qu'il faut éviter",
      items: avoid,
    },

    activities: {
      title: "Activités conseillées",
      items: result.recommended_activities || [],
    },

    four_week_plan: {
      title: "Plan de travail — 4 semaines",
      weeks: plan,
    },

    next_actions: {
      title: "Prochaines actions",
      focus: result.next_session_focus_text || "",
      items: [
        "Préparer la première séance autour des priorités identifiées",
        "Suivre les erreurs récurrentes dès la première session",
        `Réévaluer dans 4 semaines avec un mini-diagnostic ciblé`,
        "Ajuster le plan en fonction des progrès observés",
      ],
    },
  };

  const text = buildTeacherText(sections, name, mode);

  return { sections, text, title: `Rapport professeur — ${name} — ${date}` };
}

function buildStrengths(result) {
  const strengths = [];
  if (result.oral_confidence_score > 60) strengths.push("Aisance à l'oral observable");
  if (result.written_comprehension_level && !["Pré-A1", "À confirmer"].includes(result.written_comprehension_level)) strengths.push("Capacité de compréhension écrite présente");
  if (result.exposure_score > 55) strengths.push("Exposition régulière au français");
  if (result.learner_strategy_score > 60) strengths.push("Stratégies d'apprentissage actives (cherche, essaie, devine)");
  if (result.vocabulary_level && !["Pré-A1"].includes(result.vocabulary_level)) strengths.push("Vocabulaire fonctionnel de base acquis");
  if (strengths.length === 0) strengths.push("Profil en cours d'analyse — observations à compléter");
  return strengths.slice(0, 5);
}

function buildToConsolidate(result) {
  const items = [];
  if (result.emotional_block_score > 50) items.push("Confiance orale à renforcer");
  if (result.written_production_level === "Pré-A1" || result.written_production_level === "A1.1") items.push("Production écrite encore fragile");
  if (result.instruction_comprehension_level === "Pré-A1") items.push("Compréhension des consignes à travailler en priorité");
  if (result.vocabulary_level === "Pré-A1") items.push("Vocabulaire fonctionnel insuffisant pour les situations clés");
  if (result.autonomy_score < 40) items.push("Autonomie dans les tâches à développer progressivement");
  if (items.length === 0) items.push("Points à préciser après observation complémentaire");
  return items.slice(0, 5);
}

function buildTeacherText(sections, name, mode) {
  return `RAPPORT PROFESSEUR — ${name.toUpperCase()}

Date : ${sections.header.date}
Profil : ${sections.header.profile} · Diagnostic ${mode} · ${formatReliabilityLabel(sections.header.reliability)}

━━━━━━━━━━━━━━━━━━━━
SYNTHÈSE PÉDAGOGIQUE
━━━━━━━━━━━━━━━━━━━━
${sections.synthesis.text}

━━━━━━━━━━━━━━━━━━━━
NIVEAU ESTIMÉ
━━━━━━━━━━━━━━━━━━━━
${sections.levels.dimensions.map(d => `${d.label} : ${d.value || "—"}`).join("\n")}
Note : ${LEVEL_DISCLAIMER}

━━━━━━━━━━━━━━━━━━━━
PROFIL PÉDAGOGIQUE
━━━━━━━━━━━━━━━━━━━━
Profil principal : ${sections.pedagogical_profile.main}
${sections.pedagogical_profile.explanation}
Tags : ${sections.pedagogical_profile.tags.join(", ")}

━━━━━━━━━━━━━━━━━━━━
PRIORITÉS PÉDAGOGIQUES
━━━━━━━━━━━━━━━━━━━━
${sections.priorities.items.map((p, i) => `${i + 1}. ${p.title}\n   Raison : ${p.reason}\n   Actions : ${(p.actions || []).join(" · ")}`).join("\n\n")}

━━━━━━━━━━━━━━━━━━━━
MÉTHODE RECOMMANDÉE
━━━━━━━━━━━━━━━━━━━━
${sections.method.text}

━━━━━━━━━━━━━━━━━━━━
CE QU'IL FAUT ÉVITER
━━━━━━━━━━━━━━━━━━━━
${(sections.avoid.items || []).map(a => `• ${a}`).join("\n")}

━━━━━━━━━━━━━━━━━━━━
PLAN 4 SEMAINES
━━━━━━━━━━━━━━━━━━━━
${(sections.four_week_plan.weeks || []).map(w => `Semaine ${w.week} — ${w.title}\nObjectif : ${w.objective}\nActivités : ${w.activities}\nÀ surveiller : ${w.monitor}`).join("\n\n")}`;
}

// ━━━━━━━━━━━━━━━━━━━━
// RAPPORT PARENT
// ━━━━━━━━━━━━━━━━━━━━
export function generateParentReport(result, diagnostic, learner) {
  const name = learner?.display_name || learner?.first_name || "votre enfant";
  const profile_label = result.profile_label || "";
  const date = formatDate(diagnostic?.created_date || new Date());
  const ageGroup = diagnostic?.learner_profile_type;

  const strengths = buildStrengths(result);
  const difficulties = buildToConsolidate(result);

  const sections = {
    summary: {
      title: "Ce que le diagnostic révèle",
      text: buildParentSummary(name, profile_label, result, ageGroup),
    },
    strengths: {
      title: `Ce que ${name} sait déjà faire`,
      items: strengths,
    },
    difficulties: {
      title: "Ce qui est encore en cours de stabilisation",
      items: difficulties,
    },
    teacher_plan: {
      title: "Ce que le professeur va travailler",
      text: result.recommended_method_text || "Le professeur travaillera les priorités identifiées.",
      priorities: (result.priority_areas || []).map(p => p.title),
    },
    home_help: {
      title: "Comment aider à la maison",
      items: buildHomeHelp(result, ageGroup),
    },
    avoid: {
      title: "Ce qu'il vaut mieux éviter",
      items: buildParentAvoid(result, ageGroup),
    },
    next: {
      title: "Prochaine étape",
      text: `Suivre le plan sur 4 semaines, observer les progrès, et faire un bilan avec le professeur. ${name} est en progression. La régularité et la confiance sont les deux leviers les plus importants à ce stade.`,
    },
  };

  const text = buildParentText(sections, name, date);
  return { sections, text, title: `Rapport parent — ${name} — ${date}` };
}

function buildParentSummary(name, profile_label, result, ageGroup) {
  const level = result.global_level_estimate || "débutant";
  if (profile_label.includes("sécuriser") || result.emotional_block_score > 60) {
    return `${name} est en train d'apprendre le français et montre des signes de compréhension. Certaines compétences sont encore en cours de stabilisation, notamment la prise de parole spontanée. Cela est tout à fait normal à ce stade. Le niveau estimé est ${level}. ${LEVEL_DISCLAIMER}`;
  }
  return `Le diagnostic montre que ${name} est au niveau ${level} en français. Certaines compétences sont déjà présentes, d'autres nécessitent un travail régulier et ciblé. ${LEVEL_DISCLAIMER}`;
}

function buildHomeHelp(result, ageGroup) {
  const items = [
    "Encourager les tentatives, même imparfaites — chaque essai est un progrès",
    "Répéter de courtes phrases utiles dans des situations du quotidien",
    "Ne pas corriger chaque erreur : laisser l'expression se construire naturellement",
    "Revoir les mêmes mots dans plusieurs situations différentes pour mieux les mémoriser",
  ];
  if (ageGroup === "child" || ageGroup === "teen") {
    items.push("Demander à l'enfant de reformuler une consigne pour vérifier la compréhension");
    items.push("Valoriser les efforts plutôt que les résultats");
  }
  if (result.exposure_score < 40) {
    items.push("Augmenter l'exposition quotidienne au français : musique, films, lectures courtes adaptées");
  }
  return items.slice(0, 6);
}

function buildParentAvoid(result, ageGroup) {
  const items = [
    "Transformer chaque échange en évaluation ou en test",
    "Corriger trop rapidement ou trop souvent",
    "Comparer les progrès à d'autres apprenants",
    "Demander des phrases trop longues ou trop complexes trop tôt",
  ];
  if (ageGroup === "child") {
    items.push("Forcer la prise de parole quand l'enfant ne se sent pas prêt");
  }
  if (result.emotional_block_score > 50) {
    items.unshift("Exiger une réponse immédiate : laisser le temps de chercher");
  }
  return items.slice(0, 5);
}

function buildParentText(sections, name, date) {
  return `RAPPORT PARENT — ${name.toUpperCase()}
Date : ${date}

━━━━━━━━━━━━━━━━━━━━
${sections.summary.title}
━━━━━━━━━━━━━━━━━━━━
${sections.summary.text}

━━━━━━━━━━━━━━━━━━━━
${sections.strengths.title}
━━━━━━━━━━━━━━━━━━━━
${sections.strengths.items.map(s => `• ${s}`).join("\n")}

━━━━━━━━━━━━━━━━━━━━
${sections.difficulties.title}
━━━━━━━━━━━━━━━━━━━━
${sections.difficulties.items.map(d => `• ${d}`).join("\n")}

━━━━━━━━━━━━━━━━━━━━
${sections.teacher_plan.title}
━━━━━━━━━━━━━━━━━━━━
${sections.teacher_plan.text}
Priorités : ${sections.teacher_plan.priorities.join(", ")}

━━━━━━━━━━━━━━━━━━━━
${sections.home_help.title}
━━━━━━━━━━━━━━━━━━━━
${sections.home_help.items.map(h => `• ${h}`).join("\n")}

━━━━━━━━━━━━━━━━━━━━
${sections.avoid.title}
━━━━━━━━━━━━━━━━━━━━
${sections.avoid.items.map(a => `• ${a}`).join("\n")}

━━━━━━━━━━━━━━━━━━━━
${sections.next.title}
━━━━━━━━━━━━━━━━━━━━
${sections.next.text}`;
}

// ━━━━━━━━━━━━━━━━━━━━
// RAPPORT APPRENANT
// ━━━━━━━━━━━━━━━━━━━━
export function generateLearnerReport(result, diagnostic, learner) {
  const name = learner?.display_name || learner?.first_name || "vous";
  const ageGroup = diagnostic?.learner_profile_type || "adult";
  const date = formatDate(diagnostic?.created_date || new Date());
  const priorities = result.priority_areas || [];

  if (ageGroup === "child") {
    return generateChildLearnerReport(result, name, date);
  } else if (ageGroup === "teen") {
    return generateTeenLearnerReport(result, name, date, priorities);
  } else {
    return generateAdultLearnerReport(result, name, date, priorities);
  }
}

function generateChildLearnerReport(result, name, date) {
  const level = result.global_level_estimate || "débutant";
  const sections = {
    acquired: {
      title: "Ce que tu comprends déjà",
      text: `Tu reconnais déjà des mots et phrases simples en français. C'est une bonne base pour continuer.`,
    },
    next_step: {
      title: "Ce que tu vas apprendre",
      text: `La prochaine étape est d'utiliser ces mots dans des phrases courtes. Tu vas progresser pas à pas.`,
    },
    mission: {
      title: "Ta première mission",
      text: result.next_session_focus_text || "Répondre à 5 questions simples avec une phrase préparée.",
    },
  };
  const text = `POUR ${name.toUpperCase()}\n\n${sections.acquired.title}\n${sections.acquired.text}\n\n${sections.next_step.title}\n${sections.next_step.text}\n\n${sections.mission.title}\n${sections.mission.text}`;
  return { sections, text, title: `Mon bilan — ${name}` };
}

function generateTeenLearnerReport(result, name, date, priorities) {
  const level = result.global_level_estimate || "débutant";
  const profile = result.profile_label || "profil en cours d'analyse";
  const sections = {
    starting_point: {
      title: "Ton point de départ",
      text: `Ton niveau estimé est ${level}. ${LEVEL_DISCLAIMER} Ton profil montre que tu ${getTeenProfileText(result)}.`,
    },
    priorities: {
      title: "Tes priorités",
      items: priorities.slice(0, 3).map(p => p.title),
    },
    how_to_progress: {
      title: "Comment progresser",
      text: result.recommended_method_text || "Travailler régulièrement, même 15 minutes par jour.",
    },
    mission: {
      title: "Première mission",
      text: result.next_session_focus_text || "Commencer par une action concrète cette semaine.",
    },
  };
  const text = `BILAN — ${name.toUpperCase()}\n\n${sections.starting_point.title}\n${sections.starting_point.text}\n\nTes priorités :\n${sections.priorities.items.map((p, i) => `${i + 1}. ${p}`).join("\n")}\n\n${sections.how_to_progress.title}\n${sections.how_to_progress.text}\n\n${sections.mission.title}\n${sections.mission.text}`;
  return { sections, text, title: `Mon bilan de diagnostic — ${name}` };
}

function generateAdultLearnerReport(result, name, date, priorities) {
  const level = result.global_level_estimate || "À confirmer";
  const sections = {
    synthesis: {
      title: "Synthèse",
      text: `Votre niveau estimé est ${level}. ${LEVEL_DISCLAIMER} ${result.profile_explanation || ""}`,
    },
    level: {
      title: "Niveau estimé",
      dimensions: [
        { label: "Global", value: level },
        { label: "Compréhension écrite", value: result.written_comprehension_level },
        { label: "Production écrite", value: result.written_production_level },
        { label: "Interaction orale", value: result.oral_interaction_level },
      ],
    },
    priorities: {
      title: "Vos priorités de travail",
      items: priorities.slice(0, 4),
    },
    method: {
      title: "Méthode conseillée",
      text: result.recommended_method_text || "À définir avec votre professeur.",
    },
    plan: {
      title: "Plan personnel — 4 semaines",
      weeks: (result.four_week_plan || []).map(w => `Semaine ${w.week} : ${w.objective}`),
    },
    next: {
      title: "Prochaine étape",
      text: result.next_session_focus_text || "Travailler les priorités identifiées dès la prochaine séance.",
    },
  };
  const text = `BILAN DE DIAGNOSTIC — ${name.toUpperCase()}\n\n${sections.synthesis.title}\n${sections.synthesis.text}\n\n${sections.level.title}\n${sections.level.dimensions.map(d => `${d.label} : ${d.value || "—"}`).join("\n")}\n\n${sections.priorities.title}\n${sections.priorities.items.map((p, i) => `${i + 1}. ${p.title}`).join("\n")}\n\n${sections.method.title}\n${sections.method.text}\n\n${sections.plan.title}\n${sections.plan.weeks.join("\n")}`;
  return { sections, text, title: `Mon bilan de diagnostic — ${name}` };
}

function getTeenProfileText(result) {
  if (result.emotional_block_score > 60) return "sembles mieux comprendre que produire à l'oral. L'objectif n'est pas de parler parfaitement, mais de construire des réponses courtes et plus stables.";
  if (result.oral_confidence_score > 65) return "t'exprimes avec une certaine aisance. L'étape suivante est d'améliorer la précision.";
  return "es en train de construire des bases solides. La régularité est la clé principale.";
}

function formatReliabilityLabel(label) {
  const map = {
    fiable: "Diagnostic fiable",
    assez_fiable: "Diagnostic assez fiable",
    partiel: "Diagnostic partiel",
    a_confirmer: "Diagnostic à confirmer",
  };
  return map[label] || "À confirmer";
}